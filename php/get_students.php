<?php

header("Content-Type: application/json");
require_once "db.php";

$sql = "SELECT
            s.student_id,
            s.roll_no,
            s.name,
            s.email,
            s.course,
            s.photo,
            m.marks_obtained
        FROM `student table` s
        LEFT JOIN `marks table` m
        ON s.roll_no = m.student_code
        ORDER BY s.student_id DESC, m.subject_id ASC";

$result = $conn->query($sql);

if (!$result) {
    echo json_encode([
        "success" => false,
        "message" => "Failed to fetch students: " . $conn->error
    ]);
    exit;
}

$students = [];

while ($row = $result->fetch_assoc()) {

    $id = (int)$row["student_id"];

    if (!isset($students[$id])) {
        $students[$id] = [
            "id" => $id,
            "name" => $row["name"],
            "roll" => $row["roll_no"],
            "studentClass" => $row["course"],
            "email" => $row["email"],
            "photo" => $row["photo"],
            "marks" => []
        ];
    }

    if ($row["marks_obtained"] !== null) {
        $students[$id]["marks"][] = (int)$row["marks_obtained"];
    }
}

echo json_encode([
    "success" => true,
    "students" => array_values($students)
]);

$conn->close();

?>

