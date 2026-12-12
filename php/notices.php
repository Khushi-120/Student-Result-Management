<?php
header("Content-Type: application/json");
require_once "db.php";

$method = $_SERVER["REQUEST_METHOD"];

if ($method === "GET") {
    $res = $conn->query("SELECT notice_id, title, category, message, DATE_FORMAT(created_at, '%d %b %Y') as date FROM `notices` ORDER BY notice_id DESC LIMIT 10");
    $notices = [];
    while ($row = $res->fetch_assoc()) {
        $notices[] = $row;
    }
    echo json_encode(["success" => true, "notices" => $notices]);
    exit;
}

if ($method === "POST") {
    $data = json_decode(file_get_contents("php://input"), true);
    $action = $data["action"] ?? "create";

    if ($action === "delete") {
        $id = (int)($data["notice_id"] ?? 0);
        $stmt = $conn->prepare("DELETE FROM `notices` WHERE notice_id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        echo json_encode(["success" => true, "message" => "Notice deleted"]);
        exit;
    }

    $title = trim($data["title"] ?? "");
    $category = trim($data["category"] ?? "Notice");
    $message = trim($data["message"] ?? "");

    if ($title === "" || $message === "") {
        echo json_encode(["success" => false, "message" => "Title and message are required"]);
        exit;
    }

    $stmt = $conn->prepare("INSERT INTO `notices` (title, category, message) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $title, $category, $message);
    $stmt->execute();
    echo json_encode(["success" => true, "message" => "Notice published successfully!"]);
    exit;
}
?>