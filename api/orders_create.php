<?php
// api/orders_create.php
header('Content-Type: application/json; charset=utf-8');
require __DIR__ . '/db.php';

$data = json_decode(file_get_contents('php://input'), true);

$user_id = (int)($data['user_id'] ?? 0);
$items   = $data['items'] ?? [];

if ($user_id <= 0 || !is_array($items) || count($items) === 0) {
  http_response_code(400);
  echo json_encode(['error' => 'Dados do pedido inválidos.']);
  exit;
}

// carrega produtos do JSON para buscar nome e preço
$jsonPath = __DIR__ . '/../data/products.json';
$lista = json_decode(file_get_contents($jsonPath), true);
$byId  = [];
foreach ($lista as $p) {
  if (isset($p['id'])) {
    $byId[$p['id']] = $p;
  }
}

$total = 0;
$linhas = [];

foreach ($items as $it) {
  $pid = (int)($it['product_id'] ?? 0);
  $qty = (int)($it['qty'] ?? 0);

  if ($pid <= 0 || $qty <= 0 || !isset($byId[$pid])) {
    continue;
  }

  $p = $byId[$pid];

  $nome  = $p['name']  ?? 'Produto ' . $pid;
  $preco = (float)($p['price'] ?? 0);

  $subtotal = $preco * $qty;
  $total   += $subtotal;

  $linhas[] = [
    'product_id'   => $pid,
    'product_name' => $nome,
    'qty'          => $qty,
    'unit_price'   => $preco
  ];
}

if ($total <= 0 || empty($linhas)) {
  http_response_code(400);
  echo json_encode(['error' => 'Nenhum item válido no pedido.']);
  exit;
}

// grava no banco
$pdo->beginTransaction();

$stmt = $pdo->prepare("INSERT INTO orders (user_id, total) VALUES (?, ?)");
$stmt->execute([$user_id, $total]);
$order_id = $pdo->lastInsertId();

$stmtItem = $pdo->prepare("
  INSERT INTO order_items (order_id, product_id, product_name, qty, unit_price)
  VALUES (?, ?, ?, ?, ?)
");

foreach ($linhas as $l) {
  $stmtItem->execute([
    $order_id,
    $l['product_id'],
    $l['product_name'],
    $l['qty'],
    $l['unit_price']
  ]);
}

$pdo->commit();

echo json_encode([
  'ok'       => true,
  'order_id' => $order_id,
  'total'    => $total
]);
