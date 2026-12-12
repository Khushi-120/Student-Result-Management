
<?php
header("Content-Type: application/json; charset=UTF-8");
require_once "db.php";

// Fetch ALL students
$studentQuery = "SELECT student_id, roll_no, name, course, semester, photo
                 FROM `student table`
                 ORDER BY student_id ASC";

$studentResult = $conn->query($studentQuery);

if (!$studentResult || $studentResult->num_rows === 0) {
    echo json_encode([
        "success" => false,
        "message" => "No student record found."
    ]);
    exit;
}

$students = [];

while ($student = $studentResult->fetch_assoc()) {

    // Fetch marks for THIS student
    $marksQuery = "SELECT
                        s.subject_name,
                        m.marks_obtained,
                        s.max_marks,
                        CASE
                            WHEN m.marks_obtained >= s.pass_marks
                            THEN 'Pass'
                            ELSE 'Fail'
                        END AS status
                   FROM `marks table` m
                   JOIN `subject table` s
                     ON m.subject_id = s.subject_id
                   WHERE m.student_code = ?";

    $stmt = $conn->prepare($marksQuery);
    $stmt->bind_param("s", $student["roll_no"]);
    $stmt->execute();

    $marksResult = $stmt->get_result();

    $subjects = [];
    $total = 0;
    $maximum = 0;
    $overallStatus = "Pass";

    while ($row = $marksResult->fetch_assoc()) {
        $subjects[] = $row;
        $total += (float)$row["marks_obtained"];
        $maximum += (float)$row["max_marks"];

        if ($row["status"] === "Fail") {
            $overallStatus = "Fail";
        }
    }

    $stmt->close();

    $percentage = $maximum > 0
        ? round(($total / $maximum) * 100, 2)
        : null;

    // Add this student's complete information
    $student["subjects"] = $subjects;
    $student["total"] = $total;
    $student["maximum"] = $maximum;
    $student["percentage"] = $percentage;
    $student["status"] = $overallStatus;

    $students[] = $student;
}

// Fetch latest notices
$noticesQuery = "SELECT title, category, message, created_at
                 FROM notices
                 ORDER BY created_at DESC
                 LIMIT 10";

$noticesResult = $conn->query($noticesQuery);
$notices = [];

if ($noticesResult) {
    while ($notice = $noticesResult->fetch_assoc()) {
        $notices[] = $notice;
    }
}

echo json_encode([
    "success" => true,
    "parent_name" => "Parent",
    "students" => $students,
    "notices" => $notices
]);

$conn->close();
?>
