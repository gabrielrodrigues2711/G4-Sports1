<?php
// api/products.php
header('Content-Type: application/json; charset=utf-8');

// caminho para o JSON (a partir da pasta api/)
$jsonPath = __DIR__ . '/../data/products.json';

if (!file_exists($jsonPath)) {
  http_response_code(500);
  echo json_encode(['error' => 'Arquivo de produtos não encontrado.']);
  exit;
}

$lista = json_decode(file_get_contents($jsonPath), true);
if (!is_array($lista)) {
  http_response_code(500);
  echo json_encode(['error' => 'Erro ao ler produtos.']);
  exit;
}

// filtros vindos da URL
$q   = isset($_GET['q'])   ? trim($_GET['q'])   : '';
$cat = isset($_GET['cat']) ? trim($_GET['cat']) : '';

$res = [];
foreach ($lista as $p) {
  // garante campos principais
  $name     = $p['name']     ?? '';
  $category = $p['category'] ?? '';
  $brand    = $p['brand']    ?? '';
  $image    = $p['image']    ?? ($p['image_url'] ?? '');

  // ajusta caminho da imagem:
  // se começar com http, usa direto; se for "img/..." monta "assets/img/..."
  if ($image && !preg_match('~^https?://~i', $image)) {
    $image = 'assets/' . ltrim($image, '/');
  }

  // filtro de busca
  if ($q !== '') {
    $term = mb_strtolower($q, 'UTF-8');
    $hay  = mb_strtolower($name . ' ' . $category . ' ' . $brand, 'UTF-8');
    if (mb_strpos($hay, $term) === false) {
      continue;
    }
  }

  // filtro de categoria
  if ($cat !== '') {
    if (mb_strtolower($category, 'UTF-8') !== mb_strtolower($cat, 'UTF-8')) {
      continue;
    }
  }

  // devolve o produto com image_url já pronto
  $p['image_url'] = $image;
  $res[] = $p;
}

echo json_encode($res);
