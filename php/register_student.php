<?php
header("Content-Type: application/json");
require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode(["success" => false, "message" => "Invalid request"]);
    exit;
}

$name = trim($_POST["name"] ?? "");
$roll_no = trim($_POST["roll_no"] ?? "");
$email = trim($_POST["email"] ?? "");
$course = trim($_POST["course"] ?? "");
$semester = trim($_POST["semester"] ?? "");

if ($name === "" || $roll_no === "" || $email === "" || $course === "" || $semester === "" || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(["success" => false, "message" => "Please fill all fields with a valid email."]);
    exit;
}

try {
    $check = $conn->prepare("SELECT student_id FROM `student table` WHERE roll_no = ?");
    $check->bind_param("s", $roll_no);
    $check->execute();
    $check->store_result();

    if ($check->num_rows > 0) {
        $check->close();
        echo json_encode(["success" => false, "message" => "This Roll Number is already registered."]);
        exit;
    }
    $check->close();

    // Handle Profile Photo Upload
    $photoPath = null;
    if (isset($_FILES["photo"]) && $_FILES["photo"]["error"] === UPLOAD_ERR_OK) {
        $allowed = ["jpg", "jpeg", "png", "webp"];
        $ext = strtolower(pathinfo($_FILES["photo"]["name"], PATHINFO_EXTENSION));

        if (!in_array($ext, $allowed)) {
            echo json_encode(["success" => false, "message" => "Only JPG, PNG, or WEBP photos are allowed."]);
            exit;
        }

        $uploadDir = dirname(__DIR__) . "/uploads/";
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }

        $fileName = "student_" . preg_replace("/[^A-Za-z0-9]/", "", $roll_no) . "_" . time() . "." . $ext;
        if (move_uploaded_file($_FILES["photo"]["tmp_name"], $uploadDir . $fileName)) {
            $photoPath = "uploads/" . $fileName;
        }
    }

    $sql = "INSERT INTO `student table` (roll_no, name, email, course, semester, photo) VALUES (?, ?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ssssss", $roll_no, $name, $email, $course, $semester, $photoPath);
    $stmt->execute();
    $stmt->close();

    echo json_encode([
        "success" => true,
        "message" => "Successfully Registered! Welcome to ResultBook, " . $name . ".",
        "photo" => $photoPath
    ]);

} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Database Error: " . $e->getMessage()]);
}
?>