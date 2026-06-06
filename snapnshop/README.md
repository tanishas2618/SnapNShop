# 🛍️ SnapNShop — AI-Powered E-Commerce Marketplace

A full-stack e-commerce platform for small businesses featuring:
- 🔐 **Escrow Payment System** — Funds released only after delivery confirmation
- 👗 **Virtual Try-On** — Overlay product images on your photo
- 📦 **Delivery Slot Selection** — Choose your preferred delivery window
- 🧑‍💼 **Seller & Buyer Roles** — Separate dashboards and flows
- 🔑 **JWT Authentication** — Secure role-based access

---

## 🗂 Project Structure

```
snapnshop/
├── backend/                  ← Node.js + Express API
│   ├── config/
│   │   └── db.js             ← MongoDB connection
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   └── orderController.js
│   ├── middleware/
│   │   ├── auth.js           ← JWT protect + role authorize
│   │   └── error.js          ← Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Order.js
│   │   └── Cart.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── cart.js
│   │   └── orders.js
│   ├── seed.js               ← Demo data seeder
│   ├── server.js             ← Entry point
│   ├── .env                  ← Environment variables
│   └── package.json
│
├── frontend/                 ← React + Vite + Tailwind
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── Spinner.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx          ← Product listing + filters
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ProductDetail.jsx ← Virtual try-on
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx      ← Delivery slot + escrow
│   │   │   ├── Orders.jsx        ← Buyer order management
│   │   │   ├── SellerDashboard.jsx
│   │   │   └── Profile.jsx
│   │   ├── utils/
│   │   │   └── api.js            ← Axios instance
│   │   ├── App.jsx               ← Routes
│   │   ├── main.jsx
│   │   └── index.css             ← Tailwind + custom styles
│   ├── index.html
│   ├── vite.config.js            ← Proxy to :5000
│   ├── tailwind.config.js
│   └── package.json
│
├── package.json              ← Root (runs both servers)
└── README.md
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ — https://nodejs.org
- **MongoDB** (local or Atlas) — https://www.mongodb.com
- **npm** v9+

---

## 🚀 Quick Setup (Step by Step)

### 1. Clone / Extract the project
```bash
cd snapnshop
```

### 2. Install all dependencies
```bash
# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### 3. Configure environment
The `backend/.env` file is pre-configured for local development:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/snapnshop
JWT_SECRET=snapnshop_super_secret_jwt_key_2024
JWT_EXPIRE=7d
NODE_ENV=development
```

> For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string.

### 4. Start MongoDB locally
```bash
# macOS with Homebrew
brew services start mongodb-community

# Ubuntu/Linux
sudo systemctl start mongod

# Windows — start MongoDB service from Services panel
```

### 5. Seed demo data (optional but recommended)
```bash
cd backend
node seed.js
```
This creates demo accounts and 8 sample products.

### 6. Start the backend
```bash
cd backend
npm run dev
# → Server running on http://localhost:5000
```

### 7. Start the frontend (new terminal)
```bash
cd frontend
npm run dev
# → App running on http://localhost:3000
```

### 8. Open in browser
```
http://localhost:3000
```

---

## 👤 Demo Accounts (after seeding)

| Role   | Email              | Password |
|--------|--------------------|----------|
| Buyer  | buyer@demo.com     | demo123  |
| Seller | seller@demo.com    | demo123  |
| Admin  | admin@demo.com     | demo123  |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint            | Description          | Auth |
|--------|---------------------|----------------------|------|
| POST   | /api/auth/register  | Register user        | No   |
| POST   | /api/auth/login     | Login user           | No   |
| GET    | /api/auth/me        | Get current user     | Yes  |
| PUT    | /api/auth/profile   | Update profile       | Yes  |

### Products
| Method | Endpoint                  | Description           | Auth         |
|--------|---------------------------|-----------------------|--------------|
| GET    | /api/products             | List products + filter| No           |
| GET    | /api/products/:id         | Get single product    | No           |
| GET    | /api/products/seller/my   | My products           | Seller       |
| POST   | /api/products             | Create product        | Seller/Admin |
| PUT    | /api/products/:id         | Update product        | Seller/Admin |
| DELETE | /api/products/:id         | Delete product        | Seller/Admin |

### Cart
| Method | Endpoint              | Description       | Auth |
|--------|-----------------------|-------------------|------|
| GET    | /api/cart             | Get cart          | Yes  |
| POST   | /api/cart             | Add item          | Yes  |
| PUT    | /api/cart/:productId  | Update quantity   | Yes  |
| DELETE | /api/cart/:productId  | Remove item       | Yes  |
| DELETE | /api/cart             | Clear cart        | Yes  |

### Orders
| Method | Endpoint                           | Description              | Auth         |
|--------|------------------------------------|--------------------------|--------------|
| POST   | /api/orders                        | Create order (escrow)    | Buyer        |
| GET    | /api/orders/my                     | Buyer's orders           | Buyer        |
| GET    | /api/orders/seller                 | Seller's orders          | Seller       |
| GET    | /api/orders/seller/revenue         | Revenue summary          | Seller       |
| GET    | /api/orders/:id                    | Order details            | Buyer/Seller |
| PUT    | /api/orders/:id/confirm-delivery   | Confirm delivery→release | Buyer        |
| PUT    | /api/orders/:id/mark-delivered     | Mark delivered           | Seller       |
| PUT    | /api/orders/:id/cancel             | Cancel order             | Buyer        |

---

## 💳 Escrow Payment Flow

```
Buyer places order
        ↓
Payment held in ESCROW (status: paid_escrow)
        ↓
Seller marks as Delivered (status: delivered)
        ↓
Buyer confirms Delivery (status: completed)
        ↓
Seller's wallet receives payment ✅
```

---

## 👗 Virtual Try-On

1. Open any product detail page
2. Click **"Try On"** button
3. Upload your photo
4. The product overlay appears — drag to reposition
5. Adjust **size** and **opacity** sliders
6. Add to cart directly from try-on modal

---

## 🎨 Frontend Features

- **Dark theme** with orange accent — modern e-commerce aesthetic
- **Responsive** — works on mobile and desktop
- **Real-time cart** count in navbar
- **Toast notifications** for all actions
- **Protected routes** — role-based redirects
- **Search + filter** products by category, price, name
- **Delivery slot picker** — date + time window selection

---

## 🛠 Tech Stack Details

| Layer        | Technology                    |
|--------------|-------------------------------|
| Frontend     | React 18 + Vite               |
| Styling      | Tailwind CSS 3                |
| HTTP Client  | Axios                         |
| Routing      | React Router v6               |
| Notifications| React Hot Toast               |
| Backend      | Node.js + Express 4           |
| Database     | MongoDB + Mongoose            |
| Auth         | JWT (jsonwebtoken)            |
| Password     | bcryptjs                      |
| Image Upload | Base64 (stored in MongoDB)    |

---

## 🐛 Troubleshooting

**MongoDB connection error:**
```bash
# Make sure MongoDB is running
mongod --dbpath /your/db/path
```

**Port already in use:**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

**CORS errors:**
Make sure frontend runs on port 3000 — backend allows this by default.

**JWT errors:**
Clear localStorage in browser dev tools and login again.

---

## 📝 Notes for Production

1. Change `JWT_SECRET` to a strong random string
2. Use MongoDB Atlas instead of local MongoDB
3. Store images in AWS S3 or Cloudinary instead of base64
4. Add payment gateway (Razorpay/Stripe) for real escrow
5. Add email notifications for order status changes
6. Enable HTTPS
7. Set `NODE_ENV=production`
