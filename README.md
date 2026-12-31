# PixelMart — Server

The backend API for **PixelMart**, a digital-product marketplace. It is built with **Node.js**, **Express**, **MongoDB**, and **Better Auth**. The server provides public marketplace data and protected APIs for buyers, sellers, and administrators.

> **Project status:** Under active development and modularization. Treat the source code and registered routes as the authoritative record of currently available functionality. Some dashboard capabilities may still be migrating from the original backend entry file into feature modules.

PixelMart Live Website:

https://digital-marketplace-client.vercel.app

Backend API:

https://digital-marketplaces-server.vercel.app


## Contents

- [Overview](#overview)
- [Core responsibilities](#core-responsibilities)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Authentication and authorization](#authentication-and-authorization)
- [API overview](#api-overview)
- [Database](#database)
- [Deployment](#deployment)
- [Security and development notes](#security-and-development-notes)

## Overview

The server exposes the PixelMart API consumed by the Next.js client. It connects to the `digital-market` MongoDB database and uses Better Auth session cookies to identify signed-in users.

The application supports three roles:

- **Buyer** — buyer profile, overview, orders, purchases, reviews, and eligible download access.
- **Seller** — seller profile, product listings, sales, earnings, and reviews.
- **Admin** — marketplace overview, user and role management, seller applications, product moderation, orders, payments, and review moderation.

All protected API operations must validate the Better Auth session and the user's latest role and account status from MongoDB.

## Core responsibilities

- Serve public homepage and product data.
- Manage product catalog operations.
- Authenticate users through Better Auth.
- Enforce buyer, seller, and admin authorization.
- Read and update marketplace records in MongoDB.
- Provide dashboard summaries and marketplace management endpoints.
- Integrate external services through server-side configuration where applicable.

## Technology stack

| Area | Technology |
|---|---|
| Runtime | Node.js, JavaScript ES modules |
| HTTP framework | Express.js |
| Database | MongoDB |
| Authentication | Better Auth session cookies |
| Database adapter | Better Auth MongoDB adapter |
| Cross-origin requests | cors |
| Environment configuration | dotenv or the deployment platform's environment settings |

Dependency versions are defined by `package.json` and `package-lock.json`.

## Architecture

The backend is being organized by feature module. Each module separates route definitions, HTTP request handling, and business/database logic.

```text
src/
├── app.js                         # Express application and middleware
├── server.js                      # Local server startup
├── config/
│   ├── db.js                       # Shared MongoDB connection
│   └── middleware/
│       └── verifyRole.js           # Better Auth session and role guards
├── modules/
│   ├── buyer/
│   │   ├── buyer.controller.js
│   │   ├── buyer.route.js
│   │   └── buyer.service.js
│   ├── product/
│   │   ├── product.controller.js
│   │   ├── product.route.js
│   │   └── product.service.js
│   ├── seller/
│   │   ├── seller.controller.js
│   │   ├── seller.route.js
│   │   └── seller.service.js
│   └── admin/
│       ├── admin.controller.js
│       ├── admin.route.js
│       └── admin.service.js
└── routes/
    └── index.js                    # Registers feature routers
```

### Module responsibilities

- **Routes** define HTTP methods, paths, and middleware.
- **Controllers** validate request-level input, call services, and send HTTP responses.
- **Services** contain business rules and MongoDB queries.
- **Config** provides shared infrastructure such as the database connection and authentication configuration.
- **Middleware** authenticates the request and enforces role/account restrictions.

The structure above describes the intended modular layout. Keep filenames and exports consistent with the actual files present in the repository.

## Getting started

### Prerequisites

- Node.js 20 or later (use a version supported by your installed dependencies and deployment platform).
- npm.
- A MongoDB database, such as MongoDB Atlas.

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the server project root for local development. Never commit this file.

**Local development example:**

```env
NODE_ENV=development
PORT=8000
DB_URL=YOUR_MONGODB_CONNECTION_STRING
BETTER_AUTH_URL=http://localhost:8000
BETTER_AUTH_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
FRONTEND_URL=http://localhost:3000
```

Add provider credentials only for providers actually configured in the application. For example, if GitHub sign-in is enabled:

```env
GITHUB_CLIENT_ID=YOUR_GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET=YOUR_GITHUB_CLIENT_SECRET
```

If a server-side AI integration is enabled:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_AI_MODEL=YOUR_CONFIGURED_MODEL
```

Do not add unused provider variables merely because they appear in this example. The application must explicitly read and configure each variable.

### 3. Start the server

Use the script defined in `package.json`. A typical development command is:

```bash
npm run dev
```

If no development script is defined and the modular entry point is `src/server.js`, run:

```bash
node src/server.js
```

The local API is expected to be available at [http://localhost:8000](http://localhost:8000), subject to the configured port.

## Environment variables

| Variable | Required | Description |
|---|---:|---|
| `NODE_ENV` | Recommended | Runtime environment, such as `development` or `production`. |
| `PORT` | Depends on host | Local HTTP port. Some serverless hosts provide their own runtime port handling. |
| `DB_URL` | Yes | MongoDB connection string. Keep it server-side and secret. |
| `BETTER_AUTH_URL` | Yes | Public base URL of the Better Auth server. Local: `http://localhost:8000`; production: the deployed API origin. |
| `BETTER_AUTH_SECRET` | Yes | Private Better Auth signing/encryption secret. Use a strong, unique value. |
| `FRONTEND_URL` | Yes | Exact frontend origin allowed to call the API, for example `http://localhost:3000` locally. |
| `GITHUB_CLIENT_ID` | If GitHub OAuth is enabled | GitHub OAuth application client ID. |
| `GITHUB_CLIENT_SECRET` | If GitHub OAuth is enabled | GitHub OAuth application secret. |
| `GEMINI_API_KEY` | If AI integration is enabled | Server-side AI provider key. Never expose it to the browser. |
| `GEMINI_AI_MODEL` | If AI integration is enabled | Model name used by the server-side AI integration. |

### Production URL example

For the currently referenced Vercel deployments:

```env
NODE_ENV=production
BETTER_AUTH_URL=https://digital-marketplaces-server.vercel.app
FRONTEND_URL=https://digital-marketplace-client.vercel.app
```

Set `DB_URL`, `BETTER_AUTH_SECRET`, and any enabled provider credentials in the backend hosting platform's environment settings. Do not put backend secrets in the client project.

## Authentication and authorization

PixelMart uses **Better Auth session-cookie authentication**. Protected Express routes should obtain the session from the incoming request headers using the supported Better Auth server API.

The role middleware should:

1. Reject requests without a valid session.
2. Load the latest user record from the `user` collection.
3. Reject blocked accounts.
4. Check the current database role (`buyer`, `seller`, or `admin`).
5. Attach the authenticated user to the request, such as `req.buyer`, `req.seller`, or `req.admin`.
6. Continue only when the role is authorized for the route.

Do not trust role values supplied by the client. Do not treat client-side route protection as server authorization.

### CORS and cookies

The Express CORS configuration must allow the exact frontend origin and credentials. For a credentialed request, the client must send `credentials: "include"` and the server must return an explicit allowed origin with `Access-Control-Allow-Credentials: true`.

When frontend and backend are on separate sites, cookie attributes and browser third-party-cookie policies also matter. `SameSite=None` requires `Secure`; however, browser privacy settings may still block third-party cookies. Consider same-site custom domains or a same-origin reverse proxy for a more reliable deployment.

Never log cookie headers, session tokens, passwords, API keys, database connection strings, or authentication secrets.

## API overview

All API routes are mounted under `/api` unless a route is explicitly documented otherwise. The following are examples of the API areas used by the client; verify the current router registration before relying on a path in production.

| Area | Example endpoints | Access |
|---|---|---|
| Health | `GET /` | Public |
| Homepage | `GET /api/homepage-sections` | Public |
| Featured products | `GET /api/featured-products` | Public |
| Product catalog | `GET /api/products` | Public, subject to catalog rules |
| Buyer overview | `GET /api/buyer/overview` | Buyer session |
| Buyer purchases | `GET /api/buyer/orders` | Buyer session |
| Buyer profile | `GET /api/buyer/profile` | Buyer session |
| Buyer reviews | `GET /api/buyer/reviews` | Buyer session |
| Seller dashboard | `GET /api/seller/overview` | Seller session |
| Seller products | `/api/seller/products` | Seller session |
| Seller profile | `/api/seller/profile` | Seller session |
| Admin dashboard | `GET /api/admin/overview` | Admin session |
| Admin users | `/api/admin/users` | Admin session |
| Admin products | `/api/admin/products` | Admin session |

Additional sales, earnings, applications, orders, payment, and moderation endpoints may exist in the original backend and should be documented as they are migrated into modules.

## Database

The application uses the MongoDB database named `digital-market`.

Collections referenced by the marketplace include:

- `user` — Better Auth users and marketplace roles/account status.
- `products` — digital product listings.
- `orders` — purchases and order records.
- `reviews` — buyer reviews.

Other feature collections may be present for categories, downloads, seller applications, payments, and administrative activity. Use the existing collection names and document structure when migrating legacy handlers; do not create parallel collections without a deliberate migration plan.

The application should create one shared MongoDB client/connection and expose the connected database through the shared database module. Feature services should obtain the database from that shared module rather than opening a new connection.

## Deployment

The backend is deployed separately from the Next.js client.

1. Configure the backend environment variables in the hosting platform.
2. Set `BETTER_AUTH_URL` to the public backend origin.
3. Set `FRONTEND_URL` to the exact deployed client origin.
4. Configure CORS and Better Auth trusted origins to use that same frontend origin.
5. Confirm the MongoDB Atlas network-access rules allow the deployment environment to connect.
6. Deploy the backend and verify the health endpoint and public API endpoints.
7. Test a fresh sign-in and inspect the browser Network panel to confirm the authentication response sets a cookie and protected requests send it.
8. Test buyer, seller, and admin permissions separately.

For Vercel deployments, ensure the project configuration correctly exposes the Express app through the platform's supported function/route setup. A traditional long-running `app.listen()` server and a serverless function entry point are not interchangeable; follow the deployment configuration actually used by this repository.

## Security and development notes

- Keep `.env` out of version control. Commit an `.env.example` containing placeholders only.
- Rotate any credential that has been exposed in logs, source control, screenshots, or chat.
- Never expose `DB_URL`, `BETTER_AUTH_SECRET`, OAuth client secrets, or AI provider keys to the frontend.
- Keep the existing API paths and response contracts stable when moving code into modules.
- Validate and sanitize incoming request data before database writes.
- Enforce ownership checks so sellers can access only their own seller resources.
- Enforce purchase/payment checks before granting digital download access or review eligibility.
- Protect administrative actions against accidental self-demotion or removal of the last active administrator.
- Keep business logic in services and HTTP response handling in controllers.
- Add tests for authentication, role authorization, ownership, and payment-sensitive operations before production release.

## License

Add the repository's chosen license here before distributing the project publicly.
