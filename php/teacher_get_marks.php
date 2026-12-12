<?php
header("Content-Type: application/json; charset=UTF-8");
require_once "db.php";

$roll_no = trim($_GET["roll_no"] ?? "");

if ($roll_no === "") {
    echo json_encode([
        "success" => false,
        "message" => "Roll number is required"
    ]);
    exit;
}

$stmt = $conn->prepare(
    "SELECT s.subject_id, s.subject_code, s.subject_name,
            s.max_marks, s.pass_marks, m.marks_obtained
     FROM `subject table` s
     LEFT JOIN `marks table` m
       ON s.subject_id = m.subject_id
       AND m.student_code = ?
     ORDER BY s.subject_id"
);

$stmt->bind_param("s", $roll_no);
$stmt->execute();

$result = $stmt->get_result();
$subjects = [];

while ($row = $result->fetch_assoc()) {
    $subjects[] = $row;
}

echo json_encode([
    "success" => true,
    "subjects" => $subjects
]);

$stmt->close();
$conn->close();
?>