
<?php
header("Content-Type: application/json");
require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);

$roll = trim($data["roll_no"] ?? "");
$marks = $data["marks"] ?? [];

if ($roll === "" || !is_array($marks) || count($marks) === 0) {
    echo json_encode(["success" => false, "message" => "Invalid data"]);
    exit;
}

try {
    $conn->begin_transaction();

    $check = $conn->prepare(
        "SELECT roll_no FROM `student table` WHERE roll_no = ?"
    );
    $check->bind_param("s", $roll);
    $check->execute();
    $check->store_result();

    if ($check->num_rows === 0) {
        throw new Exception("Student not found");
    }
    $check->close();

    foreach ($marks as $item) {
        $subjectId = (int)($item["subject_id"] ?? 0);
        $obtained = filter_var(
            $item["marks_obtained"] ?? null,
            FILTER_VALIDATE_INT
        );

        if ($subjectId <= 0 || $obtained === false || $obtained < 0) {
            throw new Exception("Invalid marks");
        }

        $subject = $conn->prepare(
            "SELECT max_marks FROM `subject table` WHERE subject_id = ?"
        );
        $subject->bind_param("i", $subjectId);
        $subject->execute();
        $subject->bind_result($maxMarks);

        if (!$subject->fetch() || $obtained > $maxMarks) {
            $subject->close();
            throw new Exception("Marks exceed maximum marks");
        }
        $subject->close();

        $find = $conn->prepare(
            "SELECT mark_id FROM `marks table`
             WHERE student_code = ? AND subject_id = ?
             LIMIT 1"
        );
        $find->bind_param("si", $roll, $subjectId);
        $find->execute();
        $find->bind_result($markId);
        $exists = $find->fetch();
        $find->close();

        if ($exists) {
            $update = $conn->prepare(
                "UPDATE `marks table`
                 SET marks_obtained = ? WHERE mark_id = ?"
            );
            $update->bind_param("ii", $obtained, $markId);
            $update->execute();
            $update->close();
        } else {
            $insert = $conn->prepare(
                "INSERT INTO `marks table`
                 (student_code, subject_id, marks_obtained)
                 VALUES (?, ?, ?)"
            );
            $insert->bind_param("sii", $roll, $subjectId, $obtained);
            $insert->execute();
            $insert->close();
        }
    }

    $conn->commit();
    echo json_encode(["success" => true, "message" => "Marks saved successfully"]);

} catch (Throwable $e) {
    $conn->rollback();
    http_response_code(400);
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>

