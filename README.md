# FinEdge

A personal finance REST API built with Node.js, Express 5 and MongoDB (Mongoose). Users sign up, log in with a JWT, record income and expense transactions, and get an income/expense/balance summary.

## Tech stack

- **Express 5**: routing, middleware, async error forwarding
- **MongoDB + Mongoose**: persistence and aggregation
- **bcrypt**: password hashing
- **jsonwebtoken**: JWT authentication
- **express-rate-limit**: request throttling
- **cors**: cross-origin access control

## Getting started

### Prerequisites

- Node.js 20+
- A MongoDB instance (local or MongoDB Atlas)

### Setup

```bash
git clone <your-repo-url>
cd Finedge
npm install
cp .env.example .env    # then fill in the values
npm run dev
```

The server starts on `http://localhost:<PORT>` once it connects to MongoDB.

### Environment variables

| Variable | Description | Example |
|---|---|---|
| `PORT` | Port the server listens on | `3005` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/finedge` |
| `JWT_SECRET_KEY` | Secret used to sign JWTs | any long random string |
| `CORS_ORIGIN` | Frontend origin allowed by CORS | `http://localhost:5173` |
| `SUMMARY_CACHE_TTL_MS` | How long a summary stays cached (ms) | `60000` |

## Project structure

```
app.js            entry point: middleware order, routes, error handler, DB connect
routes/           URL → middleware → controller wiring
controllers/      HTTP layer: read req, call a service, send res
services/         business logic and DB access (no req/res)
models/           Mongoose schemas (User, Transaction)
middlewares/      auth, logger, rate limiters, global error handler
utils/            custom error classes, validators, DB connection, file logger
logs/             request and error logs (git-ignored)
```

Requests flow: **route → middleware → controller → service → model**. Services throw custom errors, and Express 5 forwards them to the global error handler, so controllers carry no try/catch.

## API

All endpoints accept and return JSON. Endpoints marked 🔒 need the header `Authorization: Bearer <token>`.

### Health

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Liveness check: `{ "message": "Server is ok" }` |

### Users

| Method | Path | Description |
|---|---|---|
| POST | `/users` | Sign up |
| POST | `/users/login` | Log in, returns a JWT (valid for 1 day) |

```http
POST /users
{ "name": "Asha", "email": "asha@example.com", "password": "supersecret" }

201 → { "id": "...", "name": "Asha", "email": "asha@example.com", "message": "User created successfully" }
```

```http
POST /users/login
{ "email": "asha@example.com", "password": "supersecret" }

200 → { "message": "User logged in successfully", "token": "<jwt>" }
```

### Transactions 🔒

Every query is scoped to the logged-in user, so users can't read or edit each other's transactions.

| Method | Path | Description |
|---|---|---|
| POST | `/transactions` | Create a transaction |
| GET | `/transactions` | List your transactions, newest first |
| GET | `/transactions/:id` | Get one transaction |
| PATCH | `/transactions/:id` | Update `type`, `category`, `amount` and/or `date` |
| DELETE | `/transactions/:id` | Delete a transaction (204, no body) |

```http
POST /transactions
{ "type": "expense", "category": "food", "amount": 450, "date": "2026-12-12" }

201 → { "id": "...", "type": "expense", "category": "food", "amount": 450, "date": "2026-12-12T00:00:00.000Z", "message": "Transaction created successfully" }
```

Fields:
- `type`: `"income"` or `"expense"`, required
- `category`: string, required
- `amount`: positive number, required
- `date`: `YYYY-MM-DD`, optional, defaults to now

### Summary 🔒

| Method | Path | Description |
|---|---|---|
| GET | `/summary` | Total income, total expense and balance |

Optional query params `from` and `to` (dates, e.g. `2026-12-01`) limit the range. With no params, the summary covers **all time**. A date-only `to` includes that whole day.

```http
GET /summary?from=2026-12-01&to=2026-12-31

200 → { "totalIncome": 38500, "totalExpense": 13600, "balance": 24900 }
```

Totals are computed in MongoDB with an aggregation pipeline (`$match` → `$group`), not in application memory.

## Errors

Every error returns JSON `{ "message": "..." }` with a matching status:

| Status | When |
|---|---|
| 400 | Validation failure, malformed JSON, invalid ObjectId |
| 401 | Missing, invalid or expired token; wrong credentials |
| 404 | Transaction or route not found |
| 409 | Email already registered |
| 429 | Rate limit exceeded (body: `{ "error": "..." }`) |
| 500 | Unexpected error (details are logged, never sent to the client) |

Custom error classes (`AppError` → `ValidationError`, `UnauthorizedError`, `NotFoundError`, `ConflictError`) live in `utils/error.js`. The global handler in `middlewares/error.middleware.js` also maps Mongoose `CastError`/`ValidationError`, duplicate-key `11000` and body-parser JSON errors.

Login returns the same `401 Invalid credentials` for an unknown email and a wrong password, so attackers can't use it to discover which emails are registered.

## Middleware

Applied in this order in `app.js`:

1. **Logger**: logs method, URL, status and duration of every request to the console and `logs/` (via `fs/promises`)
2. **CORS**: only `CORS_ORIGIN` is allowed
3. **Global rate limit**: 100 requests / 15 min per IP
4. **JSON body parser**
5. Routes. Signup is limited to 10 / 15 min, and login to 10 **failed** attempts / 15 min.
6. **404 handler** for unknown routes
7. **Global error handler**

## Bonus features

- **C: Persistence**: MongoDB via Mongoose instead of file storage.
- **D: Advanced middleware**: rate limiting, CORS, request logging, and an in-memory TTL cache on `/summary`.

## Design decisions and limitations

- **Summary cache is TTL-only.** Results are cached per user and date range for `SUMMARY_CACHE_TTL_MS`. A new transaction isn't reflected in the summary until that entry expires. This staleness is accepted to keep the cache simple.
- **Rate limits and cache are in memory**, per process. They reset on restart and aren't shared across instances. Running multiple instances would need a shared store such as Redis.
- **Expired cache entries** are removed only when they're read.
