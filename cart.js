/* ============================================================
   cart.js  –  Shared cart logic for Columbus Bakery Cafe
   Uses localStorage so cart persists across menu.html ↔ order.html
============================================================ */

const CART_KEY = 'columbus_cart';

/* ---------- Core Storage ---------- */

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

/* ---------- Mutations ---------- */

function addToCart(product, qty = 1) {
  const cart = getCart();
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ ...product, qty });
  }
  saveCart(cart);
}

function changeCartQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    const idx = cart.findIndex(i => i.id === id);
    cart.splice(idx, 1);
  }
  saveCart(cart);
}

function removeFromCart(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
}

/* ---------- Helpers ---------- */

function formatMoney(value) {
  return '$' + Number(value).toFixed(2);
}

function cartTotalQty() {
  return getCart().reduce((sum, i) => sum + i.qty, 0);
}

function cartSubtotal() {
  return getCart().reduce((sum, i) => sum + i.price * i.qty, 0);
}

/* ---------- UI: badges & mini-cart ---------- */

function updateCartBadges() {
  const qty = cartTotalQty();
  document.querySelectorAll('#cart-count, .cart-badge').forEach(el => {
    el.textContent = qty;
    el.style.display = qty > 0 ? 'inline-flex' : 'none';
  });
}

function showToast(message = 'Cart updated') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ---------- Mini-cart dropdown (navbar hover) ---------- */

function buildMiniCart() {
  const wrap = document.getElementById('mini-cart-dropdown');
  if (!wrap) return;

  const cart = getCart();

  if (cart.length === 0) {
    wrap.innerHTML = `
      <div class="mini-cart-empty">
        <span>Your cart is empty</span>
        <a href="menu.html" class="mini-cart-shop-link">Browse menu →</a>
      </div>`;
    return;
  }

  let rows = cart.map(item => `
    <div class="mini-cart-row">
      <div class="mini-cart-img" style="background-image:url('${item.img}')"></div>
      <div class="mini-cart-info">
        <span class="mini-cart-name">${item.name}</span>
        <span class="mini-cart-meta">×${item.qty} &nbsp;·&nbsp; ${formatMoney(item.price * item.qty)}</span>
      </div>
    </div>`).join('');

  const subtotal = cartSubtotal();

  wrap.innerHTML = `
    <div class="mini-cart-items">${rows}</div>
    <div class="mini-cart-footer">
      <div class="mini-cart-subtotal">
        <span>Subtotal</span>
        <strong>${formatMoney(subtotal)}</strong>
      </div>
    </div>`;
}