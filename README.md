# SkillSwap — Backend API Server

## Live API
https://skillswap-server.onrender.com

## Tech Stack
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Stripe Payments
- bcryptjs password hashing

## API Endpoints

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login with email/password |
| POST | /api/auth/google | Google OAuth login/register |
| GET | /api/auth/me | Get current user from token |

### Tasks
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/tasks | Browse tasks (search, filter, pagination) |
| GET | /api/tasks/latest | Latest 6 open tasks (home page) |
| GET | /api/tasks/client | Client's own tasks |
| GET | /api/tasks/:id | Single task detail |
| POST | /api/tasks | Create task (client) |
| PUT | /api/tasks/:id | Edit task (client, open only) |
| DELETE | /api/tasks/:id | Delete task (client, no accepted proposal) |
| PUT | /api/tasks/:id/complete | Submit deliverable (freelancer) |
| GET | /api/tasks/admin/all | All tasks (admin) |
| DELETE | /api/tasks/admin/:id | Delete any task (admin) |

### Proposals
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/proposals | Submit proposal (freelancer) |
| GET | /api/proposals/my | My proposals (freelancer) |
| GET | /api/proposals/client/all | All proposals for client's tasks |
| GET | /api/proposals/active | Active accepted projects (freelancer) |
| PUT | /api/proposals/:id/accept | Accept proposal (client) |
| PUT | /api/proposals/:id/reject | Reject proposal (client) |

### Payments
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/payments/create-checkout | Create Stripe session |
| GET | /api/payments/confirm-session | Verify & save payment |
| GET | /api/payments/earnings | Freelancer earnings |
| GET | /api/payments/all | All payments (admin) |

### Users
| Method | Route | Description |
|--------|-------|-------------|
| GET | /api/users/freelancers | Browse all freelancers |
| GET | /api/users/freelancers/top | Top 6 freelancers (home) |
| GET | /api/users/freelancer/:email | Public profile |
| PUT | /api/users/profile | Update own profile (freelancer) |
| GET | /api/users/admin/all | All users (admin) |
| GET | /api/users/admin/stats | Platform stats (admin) |
| PUT | /api/users/admin/:id/block | Block user (admin) |
| PUT | /api/users/admin/:id/unblock | Unblock user (admin) |

### Reviews
| Method | Route | Description |
|--------|-------|-------------|
| POST | /api/reviews | Submit review (client) |
| GET | /api/reviews/:email | Get freelancer reviews |

## Environment Variables
Create `.env` in root:
```
PORT=5000
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/skillswap
JWT_SECRET=your_long_random_secret_here
STRIPE_SECRET_KEY=sk_test_xxxxx
CLIENT_URL=http://localhost:3000
```

## NPM Packages Used
| Package | Purpose |
|---------|---------|
| express | Web server framework |
| mongoose | MongoDB ODM |
| cors | Cross-origin requests |
| dotenv | Environment variables |
| jsonwebtoken | JWT auth tokens |
| bcryptjs | Password hashing |
| stripe | Payment processing |
| nodemon | Dev auto-restart |

## Run Locally
```bash
npm install
# create .env file first
npm run dev
```
Server runs on http://localhost:5000

## Seed Admin User
Run this once in MongoDB Atlas or Compass to create admin:
```js
db.users.insertOne({
  name: "Admin",
  email: "admin1@taskhive.com",
  password: "$2a$10$YOUR_BCRYPT_HASH",
  role: "admin",
  isBlocked: false,
  createdAt: new Date()
})
```
Or use the /api/auth/register endpoint then manually set role to "admin" in MongoDB Atlas.

## Deploy to Render
1. Push code to GitHub
2. New Web Service on render.com
3. Connect skillswap-server repo
4. Add all .env variables in Environment tab
5. Build command: `npm install`
6. Start command: `node index.js`
