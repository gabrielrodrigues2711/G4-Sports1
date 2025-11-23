<?php
// api/contact.php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/db.php';

$data = json_decode(file_get_contents('php://input'), true);

$name    = trim($data['name'] ?? '');
$email   = trim($data['email'] ?? '');
$message = trim($data['message'] ?? '');

if ($name === '' || $email === '' || $message === '') {
  http_response_code(400);
  echo json_encode(['error' => 'Preencha todos os campos.']);
  exit;
}

$stmt = $pdo->prepare("INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)");
$stmt->execute([$name, $email, $message]);

echo json_encode(['ok' => true]);
