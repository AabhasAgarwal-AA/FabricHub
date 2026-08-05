# FabricHub — B2B Fabric Marketplace

A full-featured B2B fabric marketplace prototype built with Next.js 16, featuring buyer and supplier portals, AI-powered assistance, and a dark minimalist UI.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router + Turbopack) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS 4 + shadcn/ui |
| **State** | Zustand (5 stores) |
| **Database** | PostgreSQL via Prisma ORM |
| **Animations** | Framer Motion |
| **AI** | OpenRouter — google/gemma-4-31b-it:free (direct API) |
| **Forms** | React Hook Form + Zod validation |
| **Icons** | Lucide React |

---

## Project Structure

```
src/
├── app/
│   ├── api/                    # Backend API routes (11 files)
│   │   ├── route.ts              # Health check
│   │   ├── auth/route.ts          # Login, Register, Logout, Get /me
│   │   ├── products/
│   │   │   ├── route.ts            # List (search/filter/sort) + Create
│   │   │   └── [slug]/route.ts     # Get, Update, Delete by slug
│   │   ├── categories/route.ts    # List all categories with counts
│   │   ├── cart/route.ts          # Full cart CRUD
│   │   ├── orders/
│   │   │   ├── route.ts            # List + Create (from cart)
│   │   │   └── [id]/route.ts       # Get + Update status
│   │   ├── ai-chat/route.ts       # AI assistant with context
│   │   └── profile/
│   │       ├── buyer/route.ts     # Buyer profile CRUD
│   │       └── supplier/route.ts   # Supplier profile CRUD
│   ├── globals.css              # Dark theme + sharp corner overrides
│   ├── layout.tsx               # Root layout + metadata
│   └── page.tsx                 # SPA entry (Header + PageRouter)
│
├── components/
│   ├── buyer/                   # Buyer-facing pages (8 components)
│   │   ├── LandingPage.tsx       # Hero, featured, categories, CTA
│   │   ├── MarketplacePage.tsx   # Search, filter, sort, product grid
│   │   ├── ProductDetailPage.tsx # Gallery, specs, add to cart
│   │   ├── CartPage.tsx          # Cart items, quantities, totals
│   │   ├── CheckoutPage.tsx      # 3-step: Shipping → Review → Confirm
│   │   ├── BuyerDashboard.tsx    # Profile + order history tabs
│   │   ├── BuyerOnboarding.tsx   # 7-step onboarding wizard
│   │   └── AuthForms.tsx         # Login / Register with role selection
│   │
│   ├── supplier/                # Supplier-facing pages (5 components)
│   │   ├── SupplierDashboard.tsx # Stats, quick actions, recent orders
│   │   ├── SupplierInventory.tsx # Full CRUD product management
│   │   ├── SupplierOrders.tsx    # Order status management
│   │   ├── SupplierProfile.tsx   # Business info editor
│   │   └── SupplierOnboarding.tsx# Multi-step supplier setup
│   │
│   ├── shared/
│   │   └── AIChatAssistant.tsx   # Floating AI chat panel
│   │
│   └── ui/                      # shadcn/ui primitives (50+ components)
│
├── stores/                      # Zustand state management
│   ├── routeStore.ts            # Client-side SPA router with history
│   ├── authStore.ts             # Auth state, token, user, role
│   ├── cartStore.ts             # Cart items, totals, CRUD via API
│   ├── marketplaceStore.ts      # Products, categories, filters
│   └── uiStore.ts               # Mobile menu + chat panel toggles
│
├── hooks/
│   ├── use-toast.ts             # Toast notification hook
│   └── use-mobile.ts            # Mobile breakpoint detection
│
└── lib/
    ├── db.ts                   # Prisma client singleton
    └── utils.ts                 # cn() utility

prisma/
├── schema.prisma                # 7 models (User, Product, Category, etc.)

scripts/
├── seed.ts                      # Seed data (12 products, 6 categories, test users)
```

---

## Database Schema (Prisma + PostgreSQL)

| Model | Key Fields |
|-------|-----------|
| **User** | id, email, name, password (SHA-256), role (buyer/supplier), isOnboarded |
| **BuyerProfile** | userId, businessType, industry, categoriesOfInterest, preferredFabrics, typicalOrderQty, budgetRange |
| **SupplierProfile** | userId, businessName, businessType, contactInfo, businessAddress, operatingHours, productCategories, fabricTypes, minOrderQty |
| **Category** | id, name, slug, description, image |
| **Product** | id, name, slug, description, price, categoryId, supplierId, images, colors, specifications (JSON), stock, moq, isAvailable, isFeatured |
| **CartItem** | id, userId, productId, quantity |
| **Order** | id, orderNumber, userId, status, shippingInfo (JSON), totalAmount |
| **OrderItem** | id, orderId, productId, productName, quantity, price |

---

## API Endpoints

### Authentication — `/api/auth`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `POST` | `/api/auth` | No | `{ action: "register", email, name, password, role }` | Register new buyer or supplier |
| `POST` | `/api/auth` | No | `{ action: "login", email, password }` | Login and receive session token |
| `POST` | `/api/auth` | No | `{ action: "logout", token }` | Destroy session token |
| `GET` | `/api/auth?token=xxx` | Yes | — | Get current authenticated user info |

### Products — `/api/products`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api/products` | No | `?search, category, featured, minPrice, maxPrice, sort, page, limit` | List, search, filter, sort & paginate products |
| `POST` | `/api/products?token=xxx` | Supplier | `{ name, slug, description, price, categoryId, images, colors, specifications, stock, moq, isFeatured }` | Create a new product listing |

### Product Detail — `/api/products/[slug]`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api/products/[slug]` | No | — | Get a single product by slug |
| `PUT` | `/api/products/[slug]?token=xxx` | Supplier (owner) | `{ name, description, price, categoryId, images, colors, specifications, stock, moq, isAvailable, isFeatured }` | Update an existing product |
| `DELETE` | `/api/products/[slug]?token=xxx` | Supplier (owner) | — | Delete a product |

### Categories — `/api/categories`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api/categories` | No | — | List all categories with product counts |

### Cart — `/api/cart`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api/cart?token=xxx` | Yes | — | Get current user's cart with totals |
| `POST` | `/api/cart?token=xxx` | Yes | `{ productId, quantity }` | Add product to cart (or increment if exists) |
| `PUT` | `/api/cart?token=xxx` | Yes | `{ cartItemId, quantity }` | Update cart item quantity |
| `DELETE` | `/api/cart?token=xxx&cartItemId=xxx` | Yes | — | Remove an item from the cart |

### Orders — `/api/orders`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api/orders?token=xxx` | Yes | — | List orders (buyers: own; suppliers: orders with own products) |
| `POST` | `/api/orders?token=xxx` | Buyer | `{ shippingInfo }` | Create order from cart, decrement stock, clear cart |

### Order Detail — `/api/orders/[id]`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api/orders/[id]?token=xxx` | Yes | — | Get single order details (scoped to own data) |
| `PUT` | `/api/orders/[id]?token=xxx` | Supplier | `{ status }` | Update order status (pending → accepted → preparing → ready → dispatched → completed) |

### AI Chat — `/api/ai-chat`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `POST` | `/api/ai-chat` | No (optional) | `{ message, token? }` | Send message to AI assistant; uses OpenRouter with marketplace context injection |

### Buyer Profile — `/api/profile/buyer`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api/profile/buyer?token=xxx` | Buyer | — | Get buyer profile details |
| `PUT` | `/api/profile/buyer?token=xxx` | Buyer | `{ businessType, industry, categoriesOfInterest, preferredFabrics, typicalOrderQty, budgetRange, additionalPrefs }` | Upsert buyer profile and mark onboarded |

### Supplier Profile — `/api/profile/supplier`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api/profile/supplier?token=xxx` | Supplier | — | Get supplier profile details |
| `PUT` | `/api/profile/supplier?token=xxx` | Supplier | `{ businessName, businessType, contactInfo, businessAddress, operatingHours, productCategories, fabricTypes, minOrderQty, additionalInfo }` | Upsert supplier profile and mark onboarded |

### Health Check — `/api`

| Method | Endpoint | Auth | Body / Params | Description |
|--------|----------|------|---------------|-------------|
| `GET` | `/api` | No | — | Health check endpoint |

---

## Client-Side Pages (SPA Routes)

All pages are client-side routes managed by Zustand's `routeStore`. There are no Next.js file-system routes for pages — everything renders inside `src/app/page.tsx` through a `PageRouter`.

| Route Name | Component | Access | Description |
|-------------|-----------|--------|-------------|
| `landing` | `LandingPage` | Public | Hero section, featured products, category browsing, stats |
| `auth` | `AuthForms` | Public | Login and register forms with role selection (buyer/supplier) |
| `marketplace` | `MarketplacePage` | Public | Product grid with search, category filter, sort, pagination |
| `product-detail` | `ProductDetailPage` | Public | Image gallery, color swatches, specs, quantity picker, add to cart |
| `cart` | `CartPage` | Authenticated | Cart items, quantity controls, line totals, mobile sticky bar |
| `checkout` | `CheckoutPage` | Buyer | 3-step checkout: shipping info → order review → confirmation |
| `buyer-dashboard` | `BuyerDashboard` | Buyer | Profile info tab + order history tab with status tracking |
| `buyer-onboarding` | `BuyerOnboarding` | Buyer | 7-step onboarding wizard (business type, industry, fabrics, quantity, budget) |
| `supplier-dashboard` | `SupplierDashboard` | Supplier | 4 stat cards, quick actions, recent orders table |
| `supplier-inventory` | `SupplierInventory` | Supplier | Full CRUD: add, edit, delete products with images, colors, dynamic specs |
| `supplier-orders` | `SupplierOrders` | Supplier | Order list with status update workflow |
| `supplier-profile` | `SupplierProfile` | Supplier | Business info, contact, address, product details editor |
| `supplier-onboarding` | `SupplierOnboarding` | Supplier | Multi-step business setup wizard |

---

## Features

### Buyer Experience
- **Landing Page** — Hero section, featured products, category browsing, stats
- **Marketplace** — Full-text search, category filter pills, sort (price/newest), responsive grid
- **Product Detail** — Image gallery, color swatches, specifications table, quantity picker (respects MOQ)
- **Shopping Cart** — Add/remove items, adjust quantities, line totals, mobile sticky bar
- **Checkout** — 3-step flow: shipping info → order review → confirmation with order number
- **Buyer Dashboard** — Profile info, order history with status tracking
- **7-Step Onboarding** — Business type, industry, categories, fabric types, order quantity, budget

### Supplier Experience
- **Supplier Dashboard** — 4 stat cards, quick actions, recent orders table
- **Inventory Management** — Full CRUD: add, edit, delete products with images, colors, dynamic specs
- **Order Management** — Status workflow: Pending → Accepted → Preparing → Ready → Dispatched → Completed
- **Supplier Profile** — Business info, contact, address, product details sections
- **Supplier Onboarding** — Multi-step business setup wizard

### AI Features
- **AI Chat Assistant** — Floating chat panel with suggestion chips, typing indicator
- **Context-Aware** — Injects marketplace product data and user profile into LLM prompts
- **Free AI** — Uses OpenRouter with google/gemma-4-31b-it:free (swap any free model via env var)

### Design
- **Dark Minimalist Theme** — Pure black (#0a0a0a) background, dark gray surfaces
- **Sharp/Pointy UI** — Zero border-radius on all elements
- **Monochrome Palette** — White CTAs on black, gray text hierarchy
- **Fully Responsive** — Mobile-first with hamburger menu, stacked grids, sticky bars

---

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL (or change `provider` back to `"sqlite"` in `prisma/schema.prisma` for local dev without a DB server)
- npm (or bun)

### Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up your .env file (see Environment Variables section below)
cp .env.example .env

# 3. Generate Prisma client
npx prisma generate

# 4. Push schema to database
npx prisma db push

# 5. Seed with sample data (12 products, 6 categories, test users)
npx tsx scripts/seed.ts

# 6. Start development server
npm run dev
```

The app runs at `http://localhost:3000`.

---

## Running Locally — What You Need to Know

### 1. Database
The app uses **PostgreSQL** via Prisma ORM. Set your `DATABASE_URL` in `.env` to a valid PostgreSQL connection string.
- Example: `DATABASE_URL="postgresql://user:password@localhost:5432/fabrichub"`
- Run `npx prisma db push` to create tables and `npx prisma generate` to generate the client.
- If you want to use **SQLite** instead (no external DB server needed), change `provider = "postgresql"` to `provider = "sqlite"` in `prisma/schema.prisma` and set `DATABASE_URL="file:./dev.db"`. No other code changes required.
- If you want a fresh database, run `npx prisma db push --force-reset` + `npx tsx scripts/seed.ts`.

### 2. AI Chat Feature
The AI chat assistant uses **OpenRouter** with free models (default: `google/gemma-4-31b-it:free`). To enable it:
1. Go to [https://openrouter.ai/keys](https://openrouter.ai/keys)
2. Create a free account & API key
3. Set `OPENROUTER_API_KEY` in your `.env` file

You can switch to any free model by setting `OPENROUTER_MODEL` in `.env`. Browse free models at [openrouter.ai/models?q=free](https://openrouter.ai/models?q=free). If no key is set, the chat returns a 503 error — everything else works fine.

### 3. Authentication
Auth is fully in-memory (tokens stored in a server-side `Map`). No external providers needed. Tokens reset when the dev server restarts — just log in again.

### 4. Package Manager
The project uses `bun` in the sandbox but `npm` works perfectly fine locally. Either works:
```bash
npm install        # or: bun install
npm run dev        # or: bun dev
```

### 5. Environment Variables (.env)
A `.env` file is included at the project root. Here's what each variable does:

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | *(required)* | PostgreSQL connection string or SQLite file path |
| `NODE_ENV` | `development` | Node environment |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Public app URL (for any client-side URL references) |
| `OPENROUTER_API_KEY` | *(empty)* | OpenRouter API key for AI chat (free at openrouter.ai/keys) |
| `OPENROUTER_MODEL` | `google/gemma-4-31b-it:free` | Any OpenRouter model (swap freely) |

### 6. Ports
- Default port: **3000**. No Caddy proxy needed locally.
- If port 3000 is busy, change it: `npx next dev -p 3001`

### Test Accounts

| Role | Email | Password |
|------|-------|----------|
| Buyer | `buyer@example.com` | `buyer123` |
| Supplier | `premium@fabrics.com` | `supplier123` |
| Supplier | `weavecraft@fabrics.com` | `supplier123` |

### Seed Data

- **6 Categories**: Cotton, Silk, Linen, Wool, Synthetic, Blends
- **12 Products** with realistic descriptions, specs, and Unsplash images
- **3 Orders** (completed, preparing, pending statuses)
- **2 Cart Items** for the buyer account

---

## Architecture Notes

### SPA Routing
The app uses a **single-page architecture** via Zustand's `routeStore`. All pages render inside `src/app/page.tsx` through a client-side `PageRouter` — there are no Next.js file-system routes for pages. The `navigate(page, data)` function handles all transitions with Framer Motion animations.

### Authentication
In-memory token-based sessions (Map<token, userId>). Passwords are hashed with SHA-256. Suitable for prototyping — not production-hardened (no JWT, no httpOnly cookies, no token expiry).

### State Management
Five Zustand stores manage all client state:
- `routeStore` — current page, page data, navigation history
- `authStore` — token, user object, role detection, login/register/logout
- `cartStore` — cart items, totals, CRUD via API calls
- `marketplaceStore` — products, categories, search/filter/sort, server sync
- `uiStore` — mobile menu open/close, chat panel toggle

### API Routes
All 11 API route files live under `src/app/api/` and follow RESTful conventions. Auth is checked via `Authorization: Bearer <token>` header or `?token=xxx` query parameter. Supplier-only endpoints verify ownership before mutations.

---

## Build & Deploy

```bash
# Production build
npx next build

# Start production server
npx next start -p 3000

# Or use standalone output
node .next/standalone/server.js
```

---

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Next.js dev server with Turbopack |
| `npm run build` | Production build |
| `npx prisma db push` | Sync Prisma schema to database |
| `npx prisma generate` | Generate Prisma client |
| `npx prisma studio` | Open database GUI |
| `npx tsx scripts/seed.ts` | Seed database with sample data |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:reset` | Reset database (destructive) |

---

## Design System

| Token | Value | Usage |
|-------|-------|-------|
| Background | `#0a0a0a` | Page background |
| Surface | `#141414` | Cards, panels |
| Elevated | `#1a1a1a` | Inputs, nested elements |
| Border | `#262626` | All borders |
| Text Primary | `#e5e5e5` | Headings, body text |
| Text Secondary | `#737373` | Labels, descriptions |
| Text Tertiary | `#525252` | Placeholders, hints |
| CTA | `#ffffff` on `#000000` | Primary buttons |
| Border Radius | `0px` | All elements (sharp corners) |