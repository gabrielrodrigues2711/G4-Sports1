// ===== API (PHP + MySQL) =====
async function fetchProdutos({ q = '', cat = '' } = {}) {
  // monta a base da URL a partir do caminho atual
  const base = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '/');
  const url = new URL('api/products.php', base);

  if (q)   url.searchParams.set('q', q);
  if (cat) url.searchParams.set('cat', cat);

  const res = await fetch(url);
  if (!res.ok) throw new Error('Falha ao carregar produtos');
  return await res.json(); // lista de produtos
}

async function apiLogin(email, senha) {
  const res = await fetch('api/auth_login.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, senha })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Login inválido');
  }
  return data; // { ok:true, user:{...} }
}

async function apiRegister(email, senha, name) {
  const res = await fetch('api/auth_register.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, senha, name })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Falha no registro');
  }
  return data; // { ok:true, id }
}

async function apiCheckout(payload) {
  const res = await fetch('api/orders_create.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Erro no pedido');
  }
  return data; // { ok:true, order_id, total }
}

// ===== Carrinho =====
const getCart = () => JSON.parse(localStorage.getItem('cart') || '[]');

const setCart = (c) => {
  localStorage.setItem('cart', JSON.stringify(c));
  updateCartCount();
};

function updateCartCount() {
  const count = getCart().reduce((acc, i) => acc + i.qtd, 0);
  const el = document.getElementById('cartCount');
  if (el) el.textContent = count;
}

function addToCart(id) {
  const cart = getCart();
  const it = cart.find(i => i.id === id);
  if (it) it.qtd += 1;
  else cart.push({ id, qtd: 1 });
  setCart(cart);
  alert('Produto adicionado ao carrinho!');
}

function mudaQtd(id, delta) {
  const c = getCart();
  const it = c.find(i => i.id === id);
  if (!it) return;
  it.qtd += delta;
  if (it.qtd <= 0) c.splice(c.indexOf(it), 1);
  setCart(c);
  renderCart();
}

// ===== UI Produtos =====
function cardProduto(p) {
  const img = p.image_url || 'assets/img/hero.png';
  return `
    <div class="card">
      <a href="product.html?id=${p.id}">
        <img src="${img}" alt="${p.name}" onerror="this.src='assets/img/hero.png'">
      </a>
      <h3>
        <a href="product.html?id=${p.id}" class="card-title-link">
          ${p.name}
        </a>
      </h3>
      <div class="row">
        <span class="price">R$ ${Number(p.price).toFixed(2)}</span>
        <span class="muted">${p.category || ''}</span>
      </div>
      <div class="row card-actions">
        <a href="product.html?id=${p.id}" class="link">Ver detalhes</a>
        <button class="btn" type="button" onclick="addToCart(${p.id})">Adicionar</button>
      </div>
    </div>
  `;
}


function renderGrid(lista, targetId) {
  const target = document.getElementById(targetId);
  if (!target) return;
  if (!lista || lista.length === 0) {
    target.innerHTML = '<p class="muted">Nenhum produto encontrado.</p>';
    return;
  }
  target.innerHTML = lista.map(cardProduto).join('');
}

// ===== Páginas =====
async function initHome() {
  const grid = document.getElementById('produtos');
  if (!grid) return;
  try {
    const lista = await fetchProdutos();
    renderGrid(lista.slice(0, 8), 'produtos');
  } catch (e) {
    console.error(e);
    grid.innerHTML = '<p class="muted">Erro ao carregar produtos.</p>';
  }
}

async function initLoja() {
  const q   = document.getElementById('q');
  const cat = document.getElementById('cat');
  const grid = document.getElementById('gridProdutos');
  if (!grid) return;

  const filtrar = async () => {
    try {
      const lista = await fetchProdutos({ q: q?.value || '', cat: cat?.value || '' });
      renderGrid(lista, 'gridProdutos');
    } catch (e) {
      console.error(e);
      grid.innerHTML = '<p class="muted">Erro ao carregar produtos.</p>';
    }
  };

  await filtrar();
  q?.addEventListener('input', filtrar);
  cat?.addEventListener('change', filtrar);
}

async function renderCart() {
  const wrap = document.getElementById('cartView');
  if (!wrap) return;

  const cart = getCart();
  if (cart.length === 0) {
    wrap.innerHTML = '<p class="muted">Seu carrinho está vazio.</p>';
    return;
  }

  let produtos = [];
  try {
    produtos = await fetchProdutos();
  } catch (e) {
    console.error(e);
  }

  let total = 0;
  const rows = cart.map(item => {
    const p = produtos.find(pp => Number(pp.id) === Number(item.id)) || {};
    const preco = Number(p.price || 0);
    const nome  = p.name || ('Produto #' + item.id);
    const img   = p.image_url || 'assets/img/hero.png';
    const sub   = preco * item.qtd;
    total += sub;

    return `
      <div class="cart-row">
        <img src="${img}" alt="${nome}">
        <div><strong>${nome}</strong></div>
        <div>R$ ${preco.toFixed(2)}</div>
        <div>
          <button class="btn" onclick="mudaQtd(${item.id}, -1)">-</button>
          <span style="padding:0 8px">${item.qtd}</span>
          <button class="btn" onclick="mudaQtd(${item.id}, 1)">+</button>
        </div>
        <div>R$ ${sub.toFixed(2)}</div>
      </div>
    `;
  }).join('');

  wrap.innerHTML = rows + `<div class="cart-summary">Total: R$ ${total.toFixed(2)}</div>
    <button id="btnCheckout" class="btn">Finalizar compra</button>`;

  const btn = document.getElementById('btnCheckout');
  if (btn) {
    btn.addEventListener('click', async () => {
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      if (!user) {
        alert('Faça login para finalizar.');
        location.href = 'login.html';
        return;
      }

      btn.disabled = true;
      btn.textContent = 'Processando...';

      try {
        const payload = {
          user_id: user.id,
          items: cart.map(i => ({ product_id: i.id, qty: i.qtd }))
        };
        const out = await apiCheckout(payload);
        alert('Pedido #' + out.order_id + ' confirmado! Total: R$ ' + Number(out.total).toFixed(2));
        setCart([]);
        renderCart();
      } catch (e) {
        alert(e.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Finalizar compra';
      }
    });
  }
}

function initLogin() {
  const form = document.getElementById('loginForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const senha = document.getElementById('senha').value.trim();

    try {
      const out = await apiLogin(email, senha);
      localStorage.setItem('user', JSON.stringify(out.user));
      alert('Login realizado com sucesso!');
      location.href = 'index.html';
    } catch (err) {
      alert(err.message || 'Credenciais inválidas.');
    }
  });
}

function initRegister() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name  = document.getElementById('name').value.trim();
    const email = document.getElementById('emailReg').value.trim();
    const senha = document.getElementById('senhaReg').value.trim();

    try {
      await apiRegister(email, senha, name);
      const out = await apiLogin(email, senha);
      localStorage.setItem('user', JSON.stringify(out.user));
      alert('Conta criada! Você já está logado.');
      location.href = 'index.html';
    } catch (err) {
      alert('Erro ao cadastrar: ' + err.message);
    }
  });
}

function initContato() {
  const f = document.getElementById('contatoForm');
  if (!f) return;

  f.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name    = document.getElementById('nomeContato')?.value.trim() || '';
    const email   = document.getElementById('emailContato')?.value.trim() || '';
    const message = document.getElementById('msgContato')?.value.trim() || '';

    if (!name || !email || !message) {
      alert('Preencha todos os campos.');
      return;
    }

    try {
      const res = await fetch('api/contact.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Erro ao enviar mensagem');
      }
      alert('Mensagem enviada com sucesso!');
      f.reset();
    } catch (err) {
      alert('Erro ao enviar: ' + err.message);
    }
  });
}

// ===== Header / sessão do usuário =====
function loadUser() {
  const link = document.getElementById('userLink');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (!link) return;

  if (user) {
    link.textContent = 'Sair';
    link.href = '#';
    link.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('user');
      alert('Sessão encerrada.');
      location.reload();
    });
  } else {
    link.textContent = 'Login';
    link.href = 'login.html';
  }
}

// ===== Boot =====
document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  loadUser();

  const p = location.pathname.toLowerCase();
  if (p.endsWith('/index.html') || p.endsWith('/g4-sports/') || p.endsWith('/g4-sports')) initHome();
  if (p.endsWith('loja.html'))      initLoja();
  if (p.endsWith('carrinho.html'))  renderCart();
  if (p.endsWith('login.html'))     initLogin();
  if (p.endsWith('cadastro.html'))  initRegister();
  if (p.endsWith('contato.html'))   initContato();
});
