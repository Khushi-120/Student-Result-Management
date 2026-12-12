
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

$data = json_decode(file_get_contents("php://input"), true);

$student_id = (int)($data["student_id"] ?? 0);

if ($student_id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid student ID"
    ]);
    exit;
}

try {

    $conn->begin_transaction();

    // Find student roll number
    $stmt = $conn->prepare(
        "SELECT roll_no FROM `student table` WHERE student_id = ?"
    );

    $stmt->bind_param("i", $student_id);
    $stmt->execute();

    $result = $stmt->get_result();
    $student = $result->fetch_assoc();
    $stmt->close();

    if (!$student) {
        throw new Exception("Student not found");
    }

    $roll = $student["roll_no"];

    // Delete student's marks
    $stmt = $conn->prepare(
        "DELETE FROM `marks table` WHERE student_code = ?"
    );

    $stmt->bind_param("s", $roll);
    $stmt->execute();
    $stmt->close();

    // Delete student
    $stmt = $conn->prepare(
        "DELETE FROM `student table` WHERE student_id = ?"
    );

    $stmt->bind_param("i", $student_id);
    $stmt->execute();
    $stmt->close();

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Student and marks deleted successfully"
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

