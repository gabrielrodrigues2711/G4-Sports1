<?php
// api/auth_register.php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/db.php';

$data = json_decode(file_get_contents('php://input'), true);

$name  = trim($data['name']  ?? '');
$email = trim($data['email'] ?? '');
$senha = trim($data['senha'] ?? '');

if ($name === '' || $email === '' || $senha === '') {
  http_response_code(400);
  echo json_encode(['error' => 'Preencha todos os campos.']);
  exit;
}

// verifica se já existe e-mail
$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
  http_response_code(400);
  echo json_encode(['error' => 'Já existe uma conta com esse e-mail.']);
  exit;
}

$hash = password_hash($senha, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)");
$stmt->execute([$name, $email, $hash]);

echo json_encode(['ok' => true, 'id' => $pdo->lastInsertId()]);
