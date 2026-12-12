<?php

header("Content-Type: application/json");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode([
        "success" => false,
        "message" => "Invalid request"
    ]);
    exit;
}

$isMultipart = isset($_POST["name"]);
$data = $isMultipart
    ? $_POST
    : (json_decode(file_get_contents("php://input"), true) ?? []);

$id = (int)($data["student_id"] ?? 0);
$isUpdate = $id > 0;

$name = trim($data["name"] ?? "");
$roll = trim($data["roll"] ?? "");
$email = trim($data["email"] ?? "");
$course = trim($data["studentClass"] ?? "");
$marks = $isMultipart
    ? json_decode($data["marks"] ?? "[]", true)
    : ($data["marks"] ?? []);

if (
    $name === "" ||
    $roll === "" ||
    $course === "" ||
    !is_array($marks) ||
    count($marks) !== 5
) {
    echo json_encode([
        "success" => false,
        "message" => "Please fill all required fields"
    ]);
    exit;
}

foreach ($marks as $mark) {
    if (
        !is_numeric($mark) ||
        $mark < 0 ||
        $mark > 100 ||
        (int)$mark != $mark
    ) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid marks"
        ]);
        exit;
    }
}

try {
    // Optional photo upload handling
    $uploadedPhotoPath = null;
    if (isset($_FILES["photo"]) && $_FILES["photo"]["error"] === UPLOAD_ERR_OK) {
        $allowed = ["jpg", "jpeg", "png", "webp"];
        $ext = strtolower(pathinfo($_FILES["photo"]["name"], PATHINFO_EXTENSION));

        if (!in_array($ext, $allowed)) {
            throw new Exception("Only JPG, PNG, or WEBP photos are allowed.");
        }

        $uploadDir = dirname(__DIR__) . "/uploads/";
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $safeRoll = preg_replace("/[^A-Za-z0-9]/", "", $roll);
        $fileName = "student_" . $safeRoll . "_" . time() . "." . $ext;

        if (move_uploaded_file($_FILES["photo"]["tmp_name"], $uploadDir . $fileName)) {
            $uploadedPhotoPath = "uploads/" . $fileName;
        }
    }

    $conn->begin_transaction();

    // Check duplicate roll number
    $stmt = $conn->prepare(
        "SELECT student_id
         FROM `student table`
         WHERE roll_no = ? AND student_id != ?"
    );

    $stmt->bind_param("si", $roll, $id);
    $stmt->execute();

    if ($stmt->get_result()->num_rows > 0) {
        throw new Exception("This roll number already exists!");
    }

    $stmt->close();

    $semester = "3rd Year";

    if ($isUpdate) {
        // Get old roll number and existing photo
        $stmt = $conn->prepare(
            "SELECT roll_no, photo
             FROM `student table`
             WHERE student_id = ?"
        );

        $stmt->bind_param("i", $id);
        $stmt->execute();

        $oldStudent = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$oldStudent) {
            throw new Exception("Student not found");
        }

        $oldRoll = $oldStudent["roll_no"];
        $finalPhoto = $uploadedPhotoPath !== null ? $uploadedPhotoPath : $oldStudent["photo"];

        // Update student
        $stmt = $conn->prepare(
            "UPDATE `student table`
             SET roll_no = ?, name = ?, email = ?,
                 course = ?, semester = ?, photo = ?
             WHERE student_id = ?"
        );

        $stmt->bind_param(
            "ssssssi",
            $roll,
            $name,
            $email,
            $course,
            $semester,
            $finalPhoto,
            $id
        );

        $stmt->execute();
        $stmt->close();

        // Delete old marks
        $stmt = $conn->prepare(
            "DELETE FROM `marks table`
             WHERE student_code = ?"
        );

        $stmt->bind_param("s", $oldRoll);
        $stmt->execute();
        $stmt->close();

    } else {
        // Insert new student
        $stmt = $conn->prepare(
            "INSERT INTO `student table`
             (roll_no, name, email, course, semester, photo)
             VALUES (?, ?, ?, ?, ?, ?)"
        );

        $stmt->bind_param(
            "ssssss",
            $roll,
            $name,
            $email,
            $course,
            $semester,
            $uploadedPhotoPath
        );

        $stmt->execute();

        $id = $conn->insert_id;
        $stmt->close();
    }

    // Get five subjects
    $result = $conn->query(
        "SELECT subject_id
         FROM `subject table`
         ORDER BY subject_id ASC"
    );

    $subjectIds = [];

    while ($row = $result->fetch_assoc()) {
        $subjectIds[] = (int)$row["subject_id"];
    }

    if (count($subjectIds) !== 5) {
        throw new Exception("Exactly five subjects must exist");
    }

    // Insert marks
    $stmt = $conn->prepare(
        "INSERT INTO `marks table`
         (student_code, subject_id, marks_obtained)
         VALUES (?, ?, ?)"
    );

    foreach ($marks as $index => $mark) {
        $subjectId = $subjectIds[$index];
        $mark = (int)$mark;

        $stmt->bind_param("sii", $roll, $subjectId, $mark);
        $stmt->execute();
    }

    $stmt->close();

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => $isUpdate
            ? "Student updated successfully"
            : "Student registered successfully",
        "student_id" => $id,
        "photo" => $isUpdate ? ($finalPhoto ?? null) : $uploadedPhotoPath
    ]);

} catch (Throwable $e) {
    $conn->rollback();

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}

$conn->close();

?>