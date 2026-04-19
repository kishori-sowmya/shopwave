# ShopWave — Production eCommerce App

A full-stack eCommerce application with Node.js/Express backend, MongoDB database, JWT authentication, and a premium vanilla JS frontend.

---

## Folder Structure

```
shopwave/
├── backend/
│   ├── config/
│   │   ├── db.js              # MongoDB connection
│   │   └── seed.js            # Database seeder
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── productController.js
│   │   ├── orderController.js
│   │   ├── cartController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT protect + adminOnly
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Product.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   ├── cart.js
│   │   └── admin.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── css/
    │   └── main.css
    ├── js/
    │   ├── api.js             # All API calls
    │   ├── auth.js            # Auth state + UI
    │   ├── cart.js            # Cart logic + drawer
    │   ├── products.js        # Product listing + detail
    │   ├── orders.js          # Orders + checkout
    │   ├── admin.js           # Admin panel
    │   ├── router.js          # SPA navigation
    │   └── app.js             # Entry point + event listeners
    └── index.html             # Single page shell
```

---

## Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))

---

## Setup & Run

### 1. Install dependencies
```bash
cd shopwave/backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and set your MONGODB_URI and JWT_SECRET
```

### 3. Seed the database
```bash
npm run seed
```
This creates:
- **Admin:** `admin@shopwave.com` / `admin123`
- **User:** `jane@example.com` / `user123`
- 12 sample products

### 4. Start the server
```bash
npm start          
npm run dev        # development (nodemon)
```

### 5. Open the app
```
http://localhost:5000
```

---

## Deploy (Render + MongoDB Atlas)

### 1. Push this project to GitHub
Make sure this repo contains the `render.yaml` file in the root.

### 2. Create MongoDB Atlas database
- Create a free Atlas cluster.
- Create a database user.
- Add IP Access List entry (`0.0.0.0/0` for quick start, restrict later).
- Copy the connection string and replace password/database name.

### 3. Deploy on Render
- In Render, choose **New +** → **Blueprint**.
- Connect your GitHub repository.
- Render auto-detects `render.yaml` and creates the `shopwave` web service.
- Set these required environment variables in Render:
    - `MONGODB_URI` = your Atlas connection string
    - `JWT_SECRET` = long random secret

### 4. Seed production data (one-time)
After first deploy, open Render Shell for the service and run:

```bash
node config/seed.js
```

### 5. Open your deployed app
Use the Render service URL (for example: `https://shopwave.onrender.com`).

---

## API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET  | `/api/auth/me` | Protected |

### Products
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/products` | Public |
| GET | `/api/products/categories` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Admin |
| PUT | `/api/products/:id` | Admin |
| DELETE | `/api/products/:id` | Admin |

**Query params for GET /api/products:**
`category`, `minPrice`, `maxPrice`, `search`, `featured`, `page`, `limit`

### Cart
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/cart` | User |
| POST | `/api/cart` | User |
| PUT | `/api/cart/:productId` | User |
| DELETE | `/api/cart/:productId` | User |

### Orders
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/orders` | User |
| GET | `/api/orders/my` | User |
| GET | `/api/orders/:id` | User/Admin |

### Admin
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/admin/stats` | Admin |
| GET | `/api/admin/orders` | Admin |
| PUT | `/api/admin/orders/:id/status` | Admin |
| GET | `/api/admin/users` | Admin |

---

## Features

- **JWT Auth** — signup, login, role-based access (admin/user)
- **Product Catalog** — listing, filtering by category/price, full-text search, pagination
- **Product Detail** — images, description, ratings, quantity selector
- **Cart Drawer** — Amazon-style slide-out, instant updates, persisted per user
- **Checkout** — address form, payment simulation, order creation
- **Order History** — user order list with status badges
- **Admin Panel** — dashboard stats, CRUD products, order status management, user list
- **SPA Routing** — no page reloads, all navigation in-app
- **Responsive** — mobile-friendly at all breakpoints

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JS (ES6+ modules pattern) |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose ODM |
| Auth | JWT + bcryptjs |
| Validation | express-validator |
