
<?php
header("Content-Type: application/json");
require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "success" => false,
        "message" => "Invalid request method."
    ]);
    exit;
}

$student_id = (int)($_POST["student_id"] ?? 0);
$parent_name = trim($_POST["parent_name"] ?? "");
$parent_email = strtolower(trim($_POST["parent_email"] ?? ""));
$phone = trim($_POST["phone"] ?? "");
$relationship = trim($_POST["relationship"] ?? "Parent");
$password = $_POST["password"] ?? "";

if (
    $student_id <= 0 ||
    $parent_name === "" ||
    !filter_var($parent_email, FILTER_VALIDATE_EMAIL) ||
    strlen($password) < 8
) {
    echo json_encode([
        "success" => false,
        "message" => "Enter valid details. Password must be at least 8 characters."
    ]);
    exit;
}

try {
    $checkStudent = $conn->prepare(
        "SELECT student_id FROM `student table` WHERE student_id = ?"
    );
    $checkStudent->bind_param("i", $student_id);
    $checkStudent->execute();
    $checkStudent->store_result();

    if ($checkStudent->num_rows === 0) {
        $checkStudent->close();
        echo json_encode([
            "success" => false,
            "message" => "Student not found."
        ]);
        exit;
    }
    $checkStudent->close();

    $checkParent = $conn->prepare(
        "SELECT parent_id FROM parents WHERE parent_email = ?"
    );
    $checkParent->bind_param("s", $parent_email);
    $checkParent->execute();
    $checkParent->store_result();

    if ($checkParent->num_rows > 0) {
        $checkParent->close();
        echo json_encode([
            "success" => false,
            "message" => "Parent email already registered."
        ]);
        exit;
    }
    $checkParent->close();

    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $conn->prepare(
        "INSERT INTO parents
        (student_id, parent_name, parent_email, phone, password, relationship)
        VALUES (?, ?, ?, ?, ?, ?)"
    );

    $stmt->bind_param(
        "isssss",
        $student_id,
        $parent_name,
        $parent_email,
        $phone,
        $hashedPassword,
        $relationship
    );

    $stmt->execute();
    $stmt->close();

    echo json_encode([
        "success" => true,
        "message" => "Parent account registered successfully."
    ]);

} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to register parent account."
    ]);
}
?>

