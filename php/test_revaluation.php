<?php
require_once "db.php";

echo "Database connected successfully!<br>";

$result = $conn->query("SELECT COUNT(*) AS total FROM revaluation_requests");

if ($result) {
    $row = $result->fetch_assoc();
    echo "Revaluation records: " . $row["total"];
} else {
    echo "Database error: " . $conn->error;
}
?>