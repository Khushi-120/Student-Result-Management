
<?php
header("Content-Type: application/json");
require_once "db.php";

$data = json_decode(file_get_contents("php://input"), true);

if (
    !isset($data["attendance"]) ||
    !isset($data["date"]) ||
    !is_array($data["attendance"])
) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid attendance data."
    ]);
    exit;
}

$date = $data["date"];
$dateObj = DateTime::createFromFormat("Y-m-d", $date);

if (!$dateObj || $dateObj->format("Y-m-d") !== $date) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid date."
    ]);
    exit;
}

$allowedStatuses = ["Present", "Absent", "Leave"];

$conn->begin_transaction();

try {
    $stmt = $conn->prepare("
        INSERT INTO attendance (student_id, attendance_date, status)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE status = VALUES(status)
    ");

    foreach ($data["attendance"] as $item) {
        $studentId = (int)($item["student_id"] ?? 0);
        $status = $item["status"] ?? "";

        if ($studentId <= 0 || !in_array($status, $allowedStatuses, true)) {
            throw new Exception("Invalid student or attendance status.");
        }

        $stmt->bind_param("iss", $studentId, $date, $status);

        if (!$stmt->execute()) {
            throw new Exception("Unable to save attendance.");
        }
    }

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Attendance saved successfully!"
    ]);

    $stmt->close();

} catch (Exception $e) {
    $conn->rollback();

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}

$conn->close();
?>
