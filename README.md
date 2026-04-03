# 🧶 MadeByHessa — Handcrafted Wool Knitting Store

> A beautiful full-stack e-commerce website for handcrafted wool knitting products.

---

## ✨ Design

| Token | Value |
|-------|-------|
| **Primary color** | Beige family — `#FDFAF5` / `#F5ECD7` / `#EDE0C4` |
| **Accent color** | Dusty Rose — `#B5707A` / `#C4838D` / `#9E5A63` |
| **Display font** | Cormorant Garamond (elegant serif) |
| **Body font** | Jost (clean sans-serif) |

---

## 🗂️ Project Structure

```
MadeByHessa/
├── public/
│   ├── index.html          # Single-page app shell
│   ├── styles/
│   │   └── main.css        # Full stylesheet with CSS variables + animations
│   └── js/
│       └── main.js         # All frontend logic
├── data/
│   └── products.json       # Product catalog + categories
├── server.js               # Express backend (Node.js)
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- npm v9+

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start production server
npm start

# 3. OR start development server (auto-reload)
npm run dev
```

Then open: **http://localhost:3000**

> **No server? No problem.**
> The frontend also works as a static site — just open `public/index.html` in a browser. It fetches products from `/data/products.json` as a fallback and uses `localStorage` for the cart.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla HTML5, CSS3, JavaScript (ES2022) |
| Animations | CSS keyframes, IntersectionObserver, requestAnimationFrame |
| Backend | Node.js + Express |
| Data | JSON flat-file (swappable to any DB) |
| Cart | Server-side session (in-memory) + localStorage fallback |

---

## 🔌 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/api/products` | All products (supports `?category=&sort=`) |
| `GET` | `/api/products/:id` | Single product |
| `GET` | `/api/categories` | All categories |
| `GET` | `/api/cart/:sessionId` | Get cart |
| `POST` | `/api/cart/:sessionId/add` | Add item `{ productId, quantity }` |
| `DELETE` | `/api/cart/:sessionId/remove/:productId` | Remove item |
| `POST` | `/api/contact` | Contact form `{ name, email, message }` |
| `POST` | `/api/newsletter` | Newsletter signup `{ email }` |

---

## 🎨 Features

### Frontend
- **Loading screen** with yarn spinner animation
- **Sticky navbar** — transparent → frosted glass on scroll, animated underline links
- **Hero section** — morphing blob, floating info cards, animated yarn art
- **Stats section** — animated number counters triggered on scroll
- **Product grid** — category filter tabs, sort dropdown, staggered card animations
- **Product cards** — emoji art, badge labels (bestseller/new/sale), hover effects
- **Product modal** — full detail view with color selector, add-to-cart
- **About section** — morphing image frame, wool ball art, value props
- **Newsletter** — full-width rose gradient section
- **Contact form** — info cards + validated form with API submission
- **Cart drawer** — slide-in panel with item management
- **Toast notifications** — bottom-center feedback messages
- **Scroll reveal** — elements animate in as you scroll
- **Responsive** — mobile menu, adaptive grid, fluid typography

### Backend
- RESTful JSON API (Express)
- In-memory cart per session
- Contact form & newsletter endpoints
- Static file serving (serves the frontend)

---

## 📦 Product Categories

| Category | Products |
|----------|---------|
| Blankets | Chunky knit blankets |
| Accessories | Scarves, beanies, fingerless gloves |
| Clothing | Oversized sweaters |
| Baby | Cardigan + booties + hat sets |
| Home Decor | Plant hangers, pillow covers |

---

## 📋 Progress Log

| Date | Task | Status |
|------|------|--------|
| 2026-04-04 | Project structure + package.json | ✅ Done |
| 2026-04-04 | Product data JSON (8 products, 5 categories) | ✅ Done |
| 2026-04-04 | Express backend + 8 API routes | ✅ Done |
| 2026-04-04 | HTML — all 7 sections (hero, stats, products, about, newsletter, contact, footer) | ✅ Done |
| 2026-04-04 | CSS — 500+ lines, full palette, all animations | ✅ Done |
| 2026-04-04 | JavaScript — fetch, cart, modal, forms, scroll animations | ✅ Done |
| 2026-04-04 | README documentation | ✅ Done |
| 2026-04-04 | File permissions set | ✅ Done |

---

## 🎯 Future Enhancements

- [ ] Connect to a real database (MongoDB / PostgreSQL)
- [ ] User authentication (login / order history)
- [ ] Payment integration (Stripe / PayPal)
- [ ] Admin dashboard for product management
- [ ] Wishlist / favorites feature
- [ ] Product image uploads
- [ ] Email notifications (nodemailer)
- [ ] Deployment (Vercel / Railway / Fly.io)

---

## 📄 License

MIT — Made with ❤️ and 🧶 by Hessa
