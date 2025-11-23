// assets/product.js

document.addEventListener('DOMContentLoaded', () => {
  loadProduct();
});

async function loadProduct() {
  const container = document.getElementById('productDetail');
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));

  if (!id) {
    container.innerHTML = '<p class="muted">Produto não encontrado.</p>';
    return;
  }

  try {
    const res = await fetch('data/products.json');
    const lista = await res.json();
    const product = lista.find(p => Number(p.id) === id);

    if (!product) {
      container.innerHTML = '<p class="muted">Produto não encontrado.</p>';
      return;
    }

    const img = product.image_url || product.image || 'assets/img/hero.png';

    container.innerHTML = `
      <div class="product-details">
        <img src="${img}" alt="${product.name}" class="product-img">

        <div class="product-text">
          <h2>${product.name}</h2>
          <p class="muted">${product.category || ''}</p>
          <p class="price">R$ ${Number(product.price).toFixed(2)}</p>

          <p>${product.description || 'Produto disponível na G4 Sports para você elevar seu nível no esporte.'}</p>

          <button id="btnAddProduct" class="btn" type="button">
            Adicionar ao carrinho
          </button>

          <p style="margin-top:12px;">
            <a href="loja.html" class="link">Voltar para a loja</a>
          </p>
        </div>
      </div>
    `;

    const btn = document.getElementById('btnAddProduct');
    if (btn && typeof addToCart === 'function') {
      btn.addEventListener('click', () => {
        addToCart(product.id);
      });
    }
  } catch (e) {
    console.error(e);
    container.innerHTML = '<p class="muted">Erro ao carregar produto.</p>';
  }
}
