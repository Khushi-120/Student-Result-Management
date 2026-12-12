<?php

$_SERVER["REQUEST_METHOD"] = "POST";

$_POST = [
    "student_name" => "Test Student",
    "roll_no" => "120",
    "semester" => "5",
    "exam_type" => "End Semester",
    "subject" => "DBMS",
    "subject_code" => "CS501",
    "current_marks" => "35",
    "reason" => "Testing revaluation submission"
];

require "revaluation_submit.php";

?>