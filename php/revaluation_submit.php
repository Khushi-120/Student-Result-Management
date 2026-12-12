
<?php
header("Content-Type: application/json; charset=UTF-8");
require_once "db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Invalid request method."
    ]);
    exit;
}

$student_name = trim($_POST["student_name"] ?? "");
$roll_no = trim($_POST["roll_no"] ?? "");
$semester = trim($_POST["semester"] ?? "");
$exam_type = trim($_POST["exam_type"] ?? "");
$subject = trim($_POST["subject"] ?? "");
$subject_code = trim($_POST["subject_code"] ?? "");
$current_marks = $_POST["current_marks"] ?? "";
$reason = trim($_POST["reason"] ?? "");

if (
    $student_name === "" || $roll_no === "" ||
    $semester === "" || $exam_type === "" ||
    $subject === "" || $subject_code === "" ||
    $current_marks === "" || $reason === ""
) {
    echo json_encode([
        "success" => false,
        "message" => "Please fill in all required fields."
    ]);
    exit;
}

if (!is_numeric($current_marks) || $current_marks < 0) {
    echo json_encode([
        "success" => false,
        "message" => "Please enter valid marks."
    ]);
    exit;
}

$application_no = "REV" . date("Ymd") .
                  strtoupper(bin2hex(random_bytes(3)));

$sql = "INSERT INTO revaluation_requests
(application_no, student_name, roll_no, semester,
 exam_type, subject, subject_code, current_marks, reason)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database error: " . $conn->error
    ]);
    exit;
}

$marks = (float)$current_marks;

$stmt->bind_param(
    "sssssssds",
    $application_no,
    $student_name,
    $roll_no,
    $semester,
    $exam_type,
    $subject,
    $subject_code,
    $marks,
    $reason
);

if ($stmt->execute()) {
    echo json_encode([
        "success" => true,
        "message" => "Revaluation request submitted successfully!",
        "application_no" => $application_no
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Database error: " . $stmt->error
    ]);
}

$stmt->close();
$conn->close();
?>
