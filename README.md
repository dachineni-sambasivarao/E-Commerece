# Fieldstock — Full-Stack E-Commerce App

A complete online store built for hands-on learning: product catalog, cart,
checkout, order tracking, and an admin dashboard — with real authentication
and role-based access (Admin/User).

**Stack:** React (Vite + Tailwind) · Node.js/Express · MongoDB (Mongoose) · JWT auth

```
ecommerce-app/
├── backend/    Express API (auth, products, orders)
└── frontend/   React storefront + admin dashboard
```

## 1. Prerequisites

- Node.js 18+ and npm
- A MongoDB database — either:
  - **Local**: install MongoDB Community Server and run it (`mongod`), or
  - **Free cloud option**: create a free cluster at https://www.mongodb.com/cloud/atlas
    and copy its connection string

## 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Open `.env` and set `MONGO_URI` to your database connection string, and change
`JWT_SECRET` to a long random string.

Seed the database with sample products and two demo accounts:

```bash
npm run seed
```

This creates:
- **Admin** — `admin@example.com` / `admin123`
- **User** — `user@example.com` / `user1234`

(The very first account ever registered through the API also automatically
becomes an admin, so you can create your own admin account instead if you
prefer.)

Start the API server:

```bash
npm run dev        # auto-restarts on changes (nodemon)
# or
npm start
```

The API runs at `http://localhost:5000`. Check `http://localhost:5000/api/health`
to confirm it's up.

## 3. Frontend setup

In a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

The storefront runs at `http://localhost:5173`.

## 4. Using the app

- Browse the catalog and view product details as a guest.
- Sign up or log in to add items to your cart and check out.
- After checkout, view your order history under **My Orders**.
- Log in as the admin account to see the **Admin** link in the nav bar, where
  you can add/edit/delete products and update order statuses.

## 5. How the pieces fit together

- **Auth**: `POST /api/auth/register` and `/login` return a JWT, stored in
  the browser and sent as `Authorization: Bearer <token>` on every request.
  `middleware/auth.js` verifies the token and enforces role checks.
- **Products**: public reads (`GET /api/products`), admin-only writes
  (`POST` / `PUT` / `DELETE`), enforced by `requireRole('admin')`.
- **Cart**: kept entirely in the browser (React Context) until checkout —
  no server round-trip needed just to add/remove items.
- **Orders**: `POST /api/orders` atomically decrements product stock and
  creates an order record tied to the logged-in user. Admins can view all
  orders and update their status; users can only see their own.

## 6. Extending this project

Ideas if you want to keep building:
- Add product images upload (e.g. via an S3-compatible bucket) instead of URLs
- Add pagination to the catalog and admin order list
- Add real payment processing (Stripe test mode)
- Add product reviews/ratings
- Write automated tests (Jest + Supertest for the API, Vitest for the frontend)
- Swap MongoDB for PostgreSQL/MySQL with Prisma or Sequelize, if you'd rather
  practice with a relational database instead
