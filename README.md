<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=8b5cf6&height=220&section=header&text=SkillSwap%20API&fontSize=60&fontColor=ffffff&fontAlignY=38&desc=Backend%20Server%20%26%20REST%20API&descAlignY=58&descSize=20&animation=fadeIn" />

[![Live API](https://img.shields.io/badge/%F0%9F%9A%80%20Live%20API-Render-46E3B7?style=for-the-badge)](https://skillswap-server-7lb5.onrender.com)
[![Node.js](https://img.shields.io/badge/Node.js-18-339933?style=for-the-badge&logo=nodedotjs)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express)](https://expressjs.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb)](https://www.mongodb.com)
[![Stripe](https://img.shields.io/badge/Stripe-Checkout-635BFF?style=for-the-badge&logo=stripe)](https://stripe.com)
[![JWT](https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens)](https://jwt.io)

</div>

---

## 📌 Project Purpose

This is the **backend REST API** for SkillSwap — a freelance micro-task marketplace. It handles authentication, role-based authorization, task and proposal CRUD operations, Stripe payment processing with escrow logic, and admin platform management — all backed by MongoDB Atlas.

Built to demonstrate production-ready API architecture: JWT middleware, role guards, server-side pagination, secure payment confirmation, and clean RESTful route design.

---

## 🌐 Live URL

> ### 🔗 [https://skillswap-server-7lb5.onrender.com](https://skillswap-server-7lb5.onrender.com)

**GitHub (Client):** [Assingment-B13-Skillswap-client-](https://github.com/Safin313-stack/Assingment-B13-Skillswap-client-)

**Frontend Live Site:** [skillswap-client-lime.vercel.app](https://skillswap-client-lime.vercel.app/)

---

## 🔑 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin1@taskhive.com` | `admin1@taskhive.com` |

---

## ✨ Features

- 🔐 **JWT Authentication** — Register, login, and token verification with bcrypt password hashing
- 👥 **Role-Based Middleware** — Separate guards for `client`, `freelancer`, and `admin` routes
- 📋 **Task CRUD** — Create, edit (open-only), delete (no-accepted-proposal-only), and mark complete with deliverable URL
- 🔍 **Search, Filter & Pagination** — Title search, category filter, and server-side pagination (9 per page) on one endpoint
- 📬 **Proposal Workflow** — Submit, accept (one per task), and reject proposals with full validation
- 💳 **Stripe Escrow Payments** — Checkout session creation + secure `/confirm-session` verification before DB writes
- ⭐ **Reviews & Ratings** — Star ratings and comments tied to completed tasks
- 🛡️ **Admin Controls** — Block/unblock users, delete tasks, view platform-wide stats and transaction history
- 🚦 **Consistent Error Handling** — Proper status codes (400, 401, 403, 404, 500) with clear JSON messages on every route

---

## 📦 NPM Packages Used

| Package | Purpose |
|---------|---------|
| `express` | Web server & routing framework |
| `mongoose` | MongoDB object modeling (ODM) |
| `cors` | Cross-origin resource sharing |
| `dotenv` | Environment variable management |
| `jsonwebtoken` | JWT token generation & verification |
| `bcryptjs` | Password hashing |
| `stripe` | Payment processing & checkout sessions |
| `nodemon` | Dev-only auto-restart on file changes |

---

## 🗂️ Project Structure

```
skillswap-server/
├── index.js                  # Entry point — middleware, routes, server start
├── lib/
│   └── db.js                 # MongoDB connection
├── middleware/
│   ├── verifyToken.js        # JWT verification
│   └── verifyRole.js         # Role-based access guard
├── models/
│   ├── User.js
│   ├── Task.js
│   ├── Proposal.js
│   ├── Payment.js
│   └── Review.js
└── routes/
    ├── auth.js                # Register, login, /me
    ├── tasks.js                # CRUD, search, filter, pagination
    ├── proposals.js            # Submit, accept, reject, active projects
    ├── payments.js              # Stripe checkout + confirm-session
    ├── users.js                  # Profiles, freelancer browse, admin manage
    └── reviews.js                # Ratings & comments
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 18 |
| Framework | Express 4 |
| Database | MongoDB Atlas (Mongoose ODM) |
| Auth | JWT + bcrypt |
| Payments | Stripe Checkout |
| Deployment | Render |

---

## 🚀 Run Locally

```bash
# Clone the repo
git clone https://github.com/Safin313-stack/Assingment-B13-Skillswap-server.git

# Go into the folder
cd Assingment-B13-Skillswap-server

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Fill in your MongoDB URI, JWT secret, and Stripe secret key

# Start development server
npm run dev
```

---

## 🔐 Environment Variables

```env
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/skillswap
JWT_SECRET=your_long_random_secret
STRIPE_SECRET_KEY=sk_test_xxxxx
CLIENT_URL=https://skillswap-client-lime.vercel.app
```

---

## 📡 Key API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login & receive JWT |
| GET | `/api/tasks?search=&category=&page=` | Browse tasks (search/filter/paginate) |
| POST | `/api/tasks` | Create task *(client)* |
| POST | `/api/proposals` | Submit proposal *(freelancer)* |
| PUT | `/api/proposals/:id/accept` | Accept proposal *(client)* |
| POST | `/api/payments/create-checkout` | Create Stripe session |
| GET | `/api/payments/confirm-session` | Verify & save payment |
| GET | `/api/users/admin/all` | List all users *(admin)* |

---

## 👨‍💻 Developer

**Saharia Hassan Safin**
CSE Student · Daffodil International University

[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github)](https://github.com/Safin313-stack)

---

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&color=00f5e4&height=120&section=footer&animation=fadeIn" />
</div>
