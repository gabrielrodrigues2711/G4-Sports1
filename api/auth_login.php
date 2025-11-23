<?php
// api/auth_login.php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/db.php';

$data = json_decode(file_get_contents('php://input'), true);

$email = trim($data['email'] ?? '');
$senha = trim($data['senha'] ?? '');

if ($email === '' || $senha === '') {
  http_response_code(400);
  echo json_encode(['error' => 'Informe e-mail e senha.']);
  exit;
}

$stmt = $pdo->prepare("SELECT id, name, email, password_hash FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($senha, $user['password_hash'])) {
  http_response_code(401);
  echo json_encode(['error' => 'E-mail ou senha inválidos.']);
  exit;
}

echo json_encode([
  'ok'   => true,
  'user' => [
    'id'    => $user['id'],
    'name'  => $user['name'],
    'email' => $user['email']
  ]
]);
