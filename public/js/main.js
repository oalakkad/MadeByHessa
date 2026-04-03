/* ═══════════════════════════════════════════════════════════
   MadeByHessa — Main JavaScript
   ═══════════════════════════════════════════════════════════ */

// ── SESSION ID (for cart) ─────────────────────────────────────
const SESSION_ID = (() => {
  let id = localStorage.getItem('mbh_session');
  if (!id) { id = 'sess_' + Math.random().toString(36).slice(2, 11); localStorage.setItem('mbh_session', id); }
  return id;
})();

const API = ''; // same origin — server serves /api/*

// ── STATE ────────────────────────────────────────────────────
let products = [];
let categories = [];
let activeCategory = 'all';
let activeSort = '';

// ══════════════════════════════════════════════════════════════
// LOADING SCREEN
// ══════════════════════════════════════════════════════════════
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
  }, 1200);
});

// ══════════════════════════════════════════════════════════════
// NAVBAR — scroll effect + active link + mobile menu
// ══════════════════════════════════════════════════════════════
const navbar   = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navMenu');
const navLinks  = document.querySelectorAll('.navbar__link');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  updateActiveNav();
}, { passive: true });

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navMenu.classList.toggle('open');
});

navMenu.querySelectorAll('.navbar__link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
  });
});

function updateActiveNav() {
  const sections = ['home', 'products', 'about', 'contact'];
  const scrollY = window.scrollY + 120;
  for (const id of sections) {
    const el = document.getElementById(id);
    if (!el) continue;
    if (el.offsetTop <= scrollY && el.offsetTop + el.offsetHeight > scrollY) {
      navLinks.forEach(l => l.classList.toggle('active', l.dataset.nav === id));
      break;
    }
  }
}

// ══════════════════════════════════════════════════════════════
// SCROLL REVEAL — IntersectionObserver
// ══════════════════════════════════════════════════════════════
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

// ══════════════════════════════════════════════════════════════
// COUNTER ANIMATION (stats section)
// ══════════════════════════════════════════════════════════════
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.target);
    const duration = 1600;
    const start = performance.now();
    const update = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target;
    };
    requestAnimationFrame(update);
    statsObserver.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stats__number').forEach(el => statsObserver.observe(el));

// ══════════════════════════════════════════════════════════════
// FETCH PRODUCTS & CATEGORIES from API
// ══════════════════════════════════════════════════════════════
async function fetchCategories() {
  try {
    const res = await fetch(`${API}/api/categories`);
    const data = await res.json();
    if (data.success) categories = data.categories;
    renderFilters();
  } catch { /* fallback: no filters */ }
}

async function fetchProducts() {
  try {
    const params = new URLSearchParams();
    if (activeCategory !== 'all') params.set('category', activeCategory);
    if (activeSort) params.set('sort', activeSort);

    const res = await fetch(`${API}/api/products?${params}`);
    const data = await res.json();
    if (data.success) {
      products = data.products;
      renderProducts();
    }
  } catch (err) {
    console.warn('API unavailable, using embedded data');
    renderProductsFallback();
  }
}

// ══════════════════════════════════════════════════════════════
// RENDER CATEGORY FILTERS
// ══════════════════════════════════════════════════════════════
function renderFilters() {
  const container = document.getElementById('categoryFilters');
  container.innerHTML = categories.map(cat => `
    <button class="filter-btn ${cat.id === activeCategory ? 'active' : ''}"
            data-cat="${cat.id}">
      ${cat.icon} ${cat.label}
    </button>
  `).join('');

  container.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      container.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === activeCategory));
      fetchProducts();
    });
  });
}

// ══════════════════════════════════════════════════════════════
// RENDER PRODUCTS
// ══════════════════════════════════════════════════════════════
function renderProducts(list = products) {
  const grid = document.getElementById('productsGrid');
  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-mid)">No products found in this category.</div>`;
    return;
  }
  grid.innerHTML = list.map((p, i) => `
    <article class="product-card" data-id="${p.id}" style="animation-delay:${i * 0.07}s">
      <div class="product-card__art">
        ${p.badge ? `<span class="product-card__badge badge-${p.badge}">${p.badge}</span>` : ''}
        <span class="emoji">${p.emoji}</span>
      </div>
      <div class="product-card__body">
        <h3 class="product-card__name">${p.name}</h3>
        <p class="product-card__desc">${p.description}</p>
        <div class="product-card__colors">
          ${p.colors.slice(0, 3).map(c => `<span class="color-dot">${c}</span>`).join('')}
        </div>
        <div class="product-card__footer">
          <div class="product-card__pricing">
            <span class="product-card__price">${p.price} KD</span>
            ${p.originalPrice ? `<span class="product-card__original">${p.originalPrice} KD</span>` : ''}
          </div>
          <div class="product-card__rating">
            <span class="star">★</span> ${p.rating} (${p.reviews})
          </div>
          <button class="product-card__add" data-id="${p.id}" aria-label="Add to cart" title="Add to cart">+</button>
        </div>
      </div>
    </article>
  `).join('');

  // Click → open modal
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.product-card__add')) return;
      const id = parseInt(card.dataset.id);
      openModal(products.find(p => p.id === id));
    });
  });

  // Add to cart buttons
  grid.querySelectorAll('.product-card__add').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      await addToCart(id);
    });
  });
}

// ── Fallback (if server is not running) ──────────────────────
async function renderProductsFallback() {
  try {
    const res = await fetch('/data/products.json');
    const data = await res.json();
    categories = data.categories;
    products   = data.products;
    if (activeCategory !== 'all') products = products.filter(p => p.category === activeCategory);
    if (activeSort === 'price-asc') products.sort((a,b) => a.price - b.price);
    if (activeSort === 'price-desc') products.sort((a,b) => b.price - a.price);
    if (activeSort === 'rating') products.sort((a,b) => b.rating - a.rating);
    renderFilters();
    renderProducts();
  } catch { /* silently fail */ }
}

// ══════════════════════════════════════════════════════════════
// SORT
// ══════════════════════════════════════════════════════════════
document.getElementById('sortSelect').addEventListener('change', (e) => {
  activeSort = e.target.value;
  fetchProducts();
});

// ══════════════════════════════════════════════════════════════
// PRODUCT MODAL
// ══════════════════════════════════════════════════════════════
const modalOverlay = document.getElementById('modalOverlay');
const modal        = document.getElementById('productModal');
const modalContent = document.getElementById('modalContent');
const modalClose   = document.getElementById('modalClose');

function openModal(product) {
  if (!product) return;
  modalContent.innerHTML = `
    <div class="modal__art">${product.emoji}</div>
    <div class="modal__body">
      ${product.badge ? `<span class="modal__badge product-card__badge badge-${product.badge}">${product.badge}</span>` : ''}
      <h2 class="modal__name">${product.name}</h2>
      <div class="modal__price">
        ${product.price} KD
        ${product.originalPrice ? `<span>${product.originalPrice} KD</span>` : ''}
      </div>
      <div class="modal__rating">
        <span style="color:#D4A017">★</span> ${product.rating} · ${product.reviews} reviews
      </div>
      <p class="modal__desc">${product.description}</p>
      <p class="modal__colors-label">Available Colors</p>
      <div class="modal__colors">
        ${product.colors.map((c, i) => `<button class="modal__color ${i === 0 ? 'selected' : ''}">${c}</button>`).join('')}
      </div>
      <div class="modal__actions">
        <button class="btn btn--primary modal-add-btn" data-id="${product.id}">Add to Cart 🧺</button>
        <button class="btn btn--ghost modal-close-action">Maybe Later</button>
      </div>
    </div>
  `;

  // Color selection
  modalContent.querySelectorAll('.modal__color').forEach(btn => {
    btn.addEventListener('click', () => {
      modalContent.querySelectorAll('.modal__color').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
    });
  });

  // Add to cart from modal
  modalContent.querySelector('.modal-add-btn').addEventListener('click', async (e) => {
    const id = parseInt(e.target.dataset.id);
    await addToCart(id);
    closeModal();
  });

  // Close button inside modal
  modalContent.querySelector('.modal-close-action').addEventListener('click', closeModal);

  modalOverlay.classList.add('visible');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modalOverlay.classList.remove('visible');
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', closeModal);

// ══════════════════════════════════════════════════════════════
// CART
// ══════════════════════════════════════════════════════════════
const cartBtn     = document.getElementById('cartBtn');
const cartCount   = document.getElementById('cartCount');
const cartOverlay = document.getElementById('cartOverlay');
const cartDrawer  = document.getElementById('cartDrawer');
const cartBody    = document.getElementById('cartBody');
const cartFooter  = document.getElementById('cartFooter');
const cartTotalEl = document.getElementById('cartTotal');
const cartClose   = document.getElementById('cartClose');

cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
document.getElementById('cartShopBtn')?.addEventListener('click', closeCart);

function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('visible');
  document.body.style.overflow = 'hidden';
  loadCart();
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('visible');
  document.body.style.overflow = '';
}

async function addToCart(productId) {
  try {
    const res = await fetch(`${API}/api/cart/${SESSION_ID}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity: 1 })
    });
    const data = await res.json();
    if (data.success) {
      updateCartCount(data.count);
      showToast('Added to cart 🧺');
    }
  } catch {
    // Fallback: local cart
    addToLocalCart(productId);
  }
}

async function removeFromCart(productId) {
  try {
    const res = await fetch(`${API}/api/cart/${SESSION_ID}/remove/${productId}`, { method: 'DELETE' });
    const data = await res.json();
    if (data.success) {
      updateCartCount(data.count);
      renderCartItems(data.cart, data.total);
    }
  } catch {
    removeFromLocalCart(productId);
  }
}

async function loadCart() {
  try {
    const res = await fetch(`${API}/api/cart/${SESSION_ID}`);
    const data = await res.json();
    if (data.success) {
      updateCartCount(data.count);
      renderCartItems(data.cart, data.total);
    }
  } catch {
    renderCartLocal();
  }
}

function renderCartItems(cart, total) {
  if (!cart.length) {
    cartBody.innerHTML = `
      <div class="cart-empty">
        <span>🧶</span>
        <p>Your cart is empty</p>
        <button class="btn btn--primary" onclick="closeCart();document.getElementById('products').scrollIntoView({behavior:'smooth'})">Start Shopping</button>
      </div>`;
    cartFooter.style.display = 'none';
    return;
  }
  cartBody.innerHTML = cart.map(item => `
    <div class="cart-item">
      <span class="cart-item__emoji">${item.emoji}</span>
      <div class="cart-item__info">
        <p class="cart-item__name">${item.name}</p>
        <p class="cart-item__price">${(item.price * item.quantity).toFixed(2)} KD</p>
        <p class="cart-item__qty">Qty: ${item.quantity}</p>
      </div>
      <button class="cart-item__remove" data-id="${item.id}" aria-label="Remove item">✕</button>
    </div>
  `).join('');
  cartTotalEl.textContent = `${total} KD`;
  cartFooter.style.display = 'block';

  cartBody.querySelectorAll('.cart-item__remove').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id)));
  });
}

function updateCartCount(count) {
  cartCount.textContent = count;
  cartCount.classList.toggle('visible', count > 0);
}

// ── Local cart fallback (when server not running) ─────────────
let localCart = JSON.parse(localStorage.getItem('mbh_cart') || '[]');

function addToLocalCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  const existing = localCart.find(i => i.id === productId);
  if (existing) existing.quantity++;
  else localCart.push({ id: product.id, name: product.name, price: product.price, emoji: product.emoji, quantity: 1 });
  localStorage.setItem('mbh_cart', JSON.stringify(localCart));
  const count = localCart.reduce((s, i) => s + i.quantity, 0);
  updateCartCount(count);
  showToast('Added to cart 🧺');
}

function removeFromLocalCart(productId) {
  localCart = localCart.filter(i => i.id !== productId);
  localStorage.setItem('mbh_cart', JSON.stringify(localCart));
  const count = localCart.reduce((s, i) => s + i.quantity, 0);
  updateCartCount(count);
  const total = localCart.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2);
  renderCartItems(localCart, total);
}

function renderCartLocal() {
  const total = localCart.reduce((s, i) => s + i.price * i.quantity, 0).toFixed(2);
  const count = localCart.reduce((s, i) => s + i.quantity, 0);
  updateCartCount(count);
  renderCartItems(localCart, total);
}

// ══════════════════════════════════════════════════════════════
// TOAST NOTIFICATION
// ══════════════════════════════════════════════════════════════
const toast = document.getElementById('toast');
let toastTimer;
function showToast(msg) {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

// ══════════════════════════════════════════════════════════════
// NEWSLETTER FORM
// ══════════════════════════════════════════════════════════════
document.getElementById('newsletterForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = e.target.querySelector('input[type="email"]');
  const msg   = document.getElementById('newsletterMsg');
  try {
    const res  = await fetch(`${API}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: input.value })
    });
    const data = await res.json();
    msg.textContent = data.message;
    msg.style.color = '#fff';
    input.value = '';
    showToast('Subscribed! Welcome 🧶');
  } catch {
    msg.textContent = '🧶 You are subscribed! Welcome to the family.';
    input.value = '';
    showToast('Subscribed! Welcome 🧶');
  }
});

// ══════════════════════════════════════════════════════════════
// CONTACT FORM
// ══════════════════════════════════════════════════════════════
document.getElementById('contactForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name    = document.getElementById('contactName').value;
  const email   = document.getElementById('contactEmail').value;
  const message = document.getElementById('contactMsg').value;
  const resp    = document.getElementById('contactResponse');
  const btn     = e.target.querySelector('button[type="submit"]');

  btn.textContent = 'Sending...';
  btn.disabled = true;

  try {
    const res  = await fetch(`${API}/api/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message })
    });
    const data = await res.json();
    resp.textContent = data.message;
    e.target.reset();
    showToast('Message sent! 💌');
  } catch {
    resp.textContent = 'Thank you! We will get back to you soon. 💌';
    e.target.reset();
    showToast('Message sent! 💌');
  } finally {
    btn.textContent = 'Send Message';
    btn.disabled = false;
  }
});

// ══════════════════════════════════════════════════════════════
// SMOOTH SCROLL for anchor links
// ══════════════════════════════════════════════════════════════
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ══════════════════════════════════════════════════════════════
// KEYBOARD ACCESSIBILITY
// ══════════════════════════════════════════════════════════════
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeCart();
  }
});

// ══════════════════════════════════════════════════════════════
// INIT
// ══════════════════════════════════════════════════════════════
async function init() {
  await fetchCategories();
  await fetchProducts();
  // Restore local cart count
  const localCount = localCart.reduce((s, i) => s + i.quantity, 0);
  if (localCount > 0) updateCartCount(localCount);
}

init();
