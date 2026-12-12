<?php
header("Content-Type: application/json");
require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Invalid request method."]);
    exit;
}

$roll_no = trim($_POST["roll_no"] ?? "");

if ($roll_no === "") {
    echo json_encode(["success" => false, "message" => "Please enter your Roll Number."]);
    exit;
}

try {
    $sql = "SELECT
                s.roll_no,
                s.name,
                s.email,
                s.course,
                s.semester,
                s.photo,
                sub.subject_name,
                sub.max_marks,
                sub.pass_marks,
                m.marks_obtained
            FROM `student table` s
            INNER JOIN `marks table` m
                ON s.roll_no = m.student_code
            INNER JOIN `subject table` sub
                ON m.subject_id = sub.subject_id
            WHERE s.roll_no = ?
            ORDER BY sub.subject_id";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $roll_no);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        echo json_encode([
            "success" => false,
            "message" => "No result found for this Roll Number (or marks are still pending)."
        ]);
        exit;
    }

    $subjects = [];
    $total = 0;
    $maximum = 0;
    $overall_pass = true;
    $student = null;

    while ($row = $result->fetch_assoc()) {
        if ($student === null) {
            $student = [
                "roll_no" => $row["roll_no"],
                "name" => $row["name"],
                "email" => $row["email"],
                "course" => $row["course"],
                "semester" => $row["semester"],
                "photo" => $row["photo"]
            ];
        }

        $obtained = (int)$row["marks_obtained"];
        $max = (int)$row["max_marks"];
        $pass = (int)$row["pass_marks"];
        $subject_pass = $obtained >= $pass;

        if (!$subject_pass) {
            $overall_pass = false;
        }

        $total += $obtained;
        $maximum += $max;

        $subjects[] = [
            "subject_name" => $row["subject_name"],
            "marks_obtained" => $obtained,
            "max_marks" => $max,
            "status" => $subject_pass ? "Pass" : "Fail"
        ];
    }

    $percentage = $maximum > 0 ? round(($total / $maximum) * 100, 2) : 0;

    echo json_encode([
        "success" => true,
        "student" => $student,
        "subjects" => $subjects,
        "total" => $total,
        "maximum" => $maximum,
        "percentage" => $percentage,
        "status" => $overall_pass ? "Pass" : "Fail"
    ]);

    $stmt->close();
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode(["success" => false, "message" => "Unable to fetch result. Please try again."]);
}
?>