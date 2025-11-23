<?php
// api/db.php
header('Content-Type: application/json; charset=utf-8');

$host = 'localhost';
$db   = 'g4sports';
$user = 'root';
$pass = ''; // padrão do XAMPP

$dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";

$options = [
  PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
  PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
];

try {
  $pdo = new PDO($dsn, $user, $pass, $options);
} catch (Exception $e) {
  http_response_code(500);
  echo json_encode(['error' => 'Erro ao conectar no banco de dados.']);
  exit;
}
