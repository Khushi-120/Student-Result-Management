
<?php
session_start();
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

$email = strtolower(trim($_POST["parent_email"] ?? ""));
$password = $_POST["password"] ?? "";

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === "") {
    echo json_encode([
        "success" => false,
        "message" => "Please enter valid email and password."
    ]);
    exit;
}

try {
    $stmt = $conn->prepare(
        "SELECT parent_id, student_id, parent_name, password
         FROM parents
         WHERE parent_email = ?
         LIMIT 1"
    );

    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows !== 1) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid email or password."
        ]);
        exit;
    }

    $parent = $result->fetch_assoc();

    if (!password_verify($password, $parent["password"])) {
        echo json_encode([
            "success" => false,
            "message" => "Invalid email or password."
        ]);
        exit;
    }

    session_regenerate_id(true);

    $_SESSION["parent_id"] = $parent["parent_id"];
    $_SESSION["student_id"] = $parent["student_id"];
    $_SESSION["parent_name"] = $parent["parent_name"];

    echo json_encode([
        "success" => true,
        "message" => "Login successful.",
        "parent_name" => $parent["parent_name"]
    ]);

    $stmt->close();

} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode([
        "success" => false,
        "message" => "Unable to login. Please try again."
    ]);
}
?>
