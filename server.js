const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Load product data (live — re-reads on every request so edits take effect instantly)
function getProductsData() {
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'products.json'), 'utf-8'));
}

// In-memory cart store (keyed by session id via query param for simplicity)
const carts = {};

// ─── API ROUTES ───────────────────────────────────────────────

// GET all products (with optional category filter)
app.get('/api/products', (req, res) => {
  const { category, sort } = req.query;

  let products = [...getProductsData().products];

  if (category && category !== 'all') {
    products = products.filter(p => p.category === category);
  }

  if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);
  if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);

  res.json({ success: true, products, total: products.length });
});

// GET single product
app.get('/api/products/:id', (req, res) => {
  const product = getProductsData().products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product });
});

// GET categories
app.get('/api/categories', (req, res) => {
  res.json({ success: true, categories: getProductsData().categories });
});

// GET cart
app.get('/api/cart/:sessionId', (req, res) => {
  const cart = carts[req.params.sessionId] || [];
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ success: true, cart, total: total.toFixed(2), count: cart.reduce((s, i) => s + i.quantity, 0) });
});

// POST add to cart
app.post('/api/cart/:sessionId/add', (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const sid = req.params.sessionId;

  const product = getProductsData().products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  if (!carts[sid]) carts[sid] = [];

  const existing = carts[sid].find(i => i.id === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    carts[sid].push({ id: product.id, name: product.name, price: product.price, emoji: product.emoji, quantity });
  }

  const total = carts[sid].reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ success: true, cart: carts[sid], total: total.toFixed(2), count: carts[sid].reduce((s, i) => s + i.quantity, 0) });
});

// DELETE remove from cart
app.delete('/api/cart/:sessionId/remove/:productId', (req, res) => {
  const sid = req.params.sessionId;
  if (!carts[sid]) return res.json({ success: true, cart: [], total: '0.00', count: 0 });

  carts[sid] = carts[sid].filter(i => i.id !== parseInt(req.params.productId));

  const total = carts[sid].reduce((sum, item) => sum + item.price * item.quantity, 0);
  res.json({ success: true, cart: carts[sid], total: total.toFixed(2), count: carts[sid].reduce((s, i) => s + i.quantity, 0) });
});

// POST contact form
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }
  // In production: send email / save to DB
  console.log(`📩 New message from ${name} <${email}>: ${message}`);
  res.json({ success: true, message: 'Thank you! We will get back to you soon.' });
});

// POST newsletter signup
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: 'Email is required' });
  console.log(`📧 Newsletter signup: ${email}`);
  res.json({ success: true, message: 'You are subscribed! Welcome to the MadeByHessa family 🧶' });
});

// ─── CATCH ALL → serve index.html ─────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🧶 MadeByHessa server running at http://localhost:${PORT}\n`);
});

module.exports = app;
