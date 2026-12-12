<?php
header("Content-Type: application/json");
require_once "db.php";

$totalStudentsRes = $conn->query("SELECT COUNT(*) as cnt FROM `student table`");
$totalStudents = (int)$totalStudentsRes->fetch_assoc()["cnt"];

$subQuery = "SELECT 
                sub.subject_name,
                ROUND(AVG(m.marks_obtained), 1) as avg_marks,
                MAX(m.marks_obtained) as max_scored
             FROM `subject table` sub
             LEFT JOIN `marks table` m ON sub.subject_id = m.subject_id
             GROUP BY sub.subject_id
             ORDER BY sub.subject_id";

$subRes = $conn->query($subQuery);
$subjects = [];
while ($row = $subRes->fetch_assoc()) {
    $subjects[] = [
        "subject" => $row["subject_name"],
        "avg" => $row["avg_marks"] !== null ? (float)$row["avg_marks"] : 0,
        "highest" => $row["max_scored"] !== null ? (int)$row["max_scored"] : 0
    ];
}

// Pass / Fail count across students with marks
$stuMarksQuery = "SELECT s.roll_no, MIN(m.marks_obtained) as min_mark, AVG(m.marks_obtained) as avg_pct
                  FROM `student table` s
                  INNER JOIN `marks table` m ON s.roll_no = m.student_code
                  GROUP BY s.roll_no";
$stuRes = $conn->query($stuMarksQuery);

$passed = 0;
$failed = 0;
$sumAvg = 0;
$evaluated = 0;

while ($r = $stuRes->fetch_assoc()) {
    $evaluated++;
    $sumAvg += (float)$r["avg_pct"];
    if ((int)$r["min_mark"] >= 35) {
        $passed++;
    } else {
        $failed++;
    }
}

echo json_encode([
    "success" => true,
    "total_students" => $totalStudents,
    "evaluated" => $evaluated,
    "passed" => $passed,
    "failed" => $failed,
    "overall_avg" => $evaluated > 0 ? round($sumAvg / $evaluated, 1) : 0,
    "subjects" => $subjects
]);
?>