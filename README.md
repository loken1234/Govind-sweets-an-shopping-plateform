# Govind Sweets — Full-Stack E-Commerce Website

A full-stack e-commerce web application for **Govind Sweets**, built with **React + Vite + Redux Toolkit** on the frontend and **Node.js + Express + MongoDB** on the backend, featuring JWT authentication, cart & address management, Cloudinary media storage, and Razorpay payment integration.

---

## Live Demo

- **Frontend (Static Site):** https://ai-assisted-project-3-eccomerce-website.onrender.com
- **Backend (REST API):** https://eccomerce-backend-auk8.onrender.com

> **Note:** Both services are hosted on Render's free tier. The backend may take ~30–50 seconds to wake up on the first request after 15 minutes of inactivity.

---

## Features

- **User Authentication & Profile**
  - Customer registration, login, logout, password reset, and profile retrieval/update
  - JWT-based authentication with protected routes and automatic `401` handling
- **Product Catalog**
  - Browse products, view product details, filter by categories & brands, and hero sliders
- **Shopping Cart**
  - Add, update quantity, remove items, and clear cart
- **Address Management**
  - Add, edit, delete, and set default delivery addresses
- **Checkout & Payments**
  - Checkout summary, order placement, and online payment via **Razorpay** (order creation & signature verification)
- **Media & Storage**
  - Product/slider image uploads powered by **Cloudinary** & **Multer**

---

## Tech Stack

### Frontend
- **React 19** & **Vite 8**
- **Redux Toolkit** & **React Redux** (state management)
- **React Router DOM 7** (client-side routing)
- **Axios** (API client with JWT request/response interceptors)
- **React Hook Form** & **React Toastify**

### Backend
- **Node.js** & **Express 5**
- **MongoDB** & **Mongoose 9**
- **JWT (`jsonwebtoken`)** & **bcryptjs**
- **Razorpay** (payment gateway)
- **Cloudinary** & **Multer** (image storage)
- **Express Validator**, **CORS**, **Morgan**, **dotenv**

---

## Project Structure

```text
ecommerce website/
├── backend/
│   ├── config/          # DB connection, Cloudinary config, seed script
│   ├── controllers/     # Auth, product, cart, address, order controllers
│   ├── middleware/      # Auth & error handling middleware
│   ├── models/          # Mongoose schemas (User, Product, Category, Brand, Slider, Cart, Address, Order)
│   ├── routes/          # Express API route definitions
│   ├── utils/           # Helper utilities
│   ├── package.json
│   └── server.js        # Express app entry point
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/         # Axios instance configuration
│   │   ├── pages/       # Login, Register, Products, ProductDetail, Cart, Address, Checkout, OrderSuccess
│   │   └── ...
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
├── govindsweets.postman_collection (1).json
└── render.yaml          # Render Blueprint for backend + frontend
```

---

## Local Setup

### Prerequisites
- **Node.js** `>= 18.0.0`
- **MongoDB** (local or MongoDB Atlas)
- **Cloudinary** account
- **Razorpay** account (test or live keys)

### 1. Clone the repository
```bash
git clone https://github.com/loken1234/AI-Assisted-Project-3-ECCOMERCE-WEBSITE.git
cd "AI-Assisted-Project-3-ECCOMERCE-WEBSITE"
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Create `backend/.env` with the following variables:
```env
PORT=8000
NODE_ENV=development
MONGODB_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/<dbname>
JWT_SECRET_KEY=your_jwt_secret_here

CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Optional — seed the database with sample data:
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev
```
The API will run at `http://localhost:8000`.

### 3. Setup Frontend
```bash
cd ../frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:8000/api
```

Start the frontend dev server:
```bash
npm run dev
```
The app will run at `http://localhost:3000`.

---

## API Endpoints

Base URL: `/api`

### Authentication & Profile
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/customer/register` | Public | Register a new customer |
| `POST` | `/api/login` | Public | Login and receive JWT |
| `POST` | `/api/logout` | Protected | Logout customer |
| `POST` | `/api/forgot-password` | Public | Request password reset |
| `GET` | `/api/customer/profile` | Protected | Get customer profile |
| `PUT` | `/api/customer/profile` | Protected | Update customer profile |

### Products, Categories, Brands & Sliders
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | Get all products |
| `GET` | `/api/products/:id` | Public | Get single product by ID |
| `GET` | `/api/categories` | Public | Get all categories |
| `GET` | `/api/brands` | Public | Get all brands |
| `GET` | `/api/sliders` | Public | Get homepage sliders |

### Cart
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | Protected | Get user's cart |
| `POST` | `/api/cart/add` | Protected | Add item to cart |
| `PUT` | `/api/cart/update/:itemId` | Protected | Update cart item quantity |
| `DELETE` | `/api/cart/remove/:itemId` | Protected | Remove item from cart |
| `DELETE` | `/api/cart/clear` | Protected | Clear entire cart |

### Addresses
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/addresses` | Protected | Get saved addresses |
| `POST` | `/api/addresses` | Protected | Add a new address |
| `PUT` | `/api/addresses/:id` | Protected | Update an address |
| `DELETE` | `/api/addresses/:id` | Protected | Delete an address |
| `PATCH` | `/api/addresses/:id/default` | Protected | Set default address |

### Orders & Payments
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders/checkout-summary` | Protected | Calculate checkout summary |
| `POST` | `/api/orders/place` | Protected | Place an order |
| `POST` | `/api/orders/razorpay/create` | Protected | Create Razorpay order |
| `POST` | `/api/orders/razorpay/verify` | Protected | Verify Razorpay payment |
| `GET` | `/api/orders/:id` | Protected | Get order details |

---

## Deployment (Render)

This repository includes a [`render.yaml`](./render.yaml) Blueprint for deploying both services on Render:

1. **Backend Web Service** (`rootDir: backend`)
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Set environment variables: `NODE_ENV=production`, `MONGODB_URL`, `JWT_SECRET_KEY`, `CLOUDINARY_*`, `RAZORPAY_*`
2. **Frontend Static Site** (`rootDir: frontend`)
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
   - Environment Variable: `VITE_API_URL=https://<your-backend-service>.onrender.com/api`
   - Redirects/Rewrites: `/*` → `/index.html` (`Rewrite`) for React Router SPA support.
