<?php
header("Content-Type: application/json");

require_once "db.php";

$sql = "SELECT student_id, roll_no, name, email, course, semester
        FROM `student table`
        ORDER BY student_id DESC";

$result = $conn->query($sql);

$students = [];

while ($row = $result->fetch_assoc()) {
    $students[] = $row;
}

echo json_encode([
    "success" => true,
    "students" => $students
]);
?>
