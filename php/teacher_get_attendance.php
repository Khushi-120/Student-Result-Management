
<?php
header("Content-Type: application/json");
require_once "db.php";

$date = $_GET["date"] ?? date("Y-m-d");

// Date validation
$dateObj = DateTime::createFromFormat("Y-m-d", $date);

if (!$dateObj || $dateObj->format("Y-m-d") !== $date) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid date."
    ]);
    exit;
}

$sql = "SELECT 
            s.student_id,
            s.roll_no,
            s.name,
            s.course,
            s.semester,
            a.status
        FROM `student table` s
        LEFT JOIN attendance a
            ON s.student_id = a.student_id
            AND a.attendance_date = ?
        ORDER BY s.name ASC";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Database query failed."
    ]);
    exit;
}

$stmt->bind_param("s", $date);
$stmt->execute();

$result = $stmt->get_result();
$students = [];

while ($row = $result->fetch_assoc()) {
    $students[] = $row;
}

echo json_encode([
    "success" => true,
    "students" => $students
]);

$stmt->close();
$conn->close();
?>
