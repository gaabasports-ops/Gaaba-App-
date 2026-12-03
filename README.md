# Gaaba Sport — Ecommerce Web App

A premium, mobile-first ecommerce web application for **Gaaba Sport**, a boxing and combat-sports equipment brand. It includes a full public storefront, PDF catalogs with in-browser preview, customer accounts, and a separate secure admin dashboard where **everything on the site can be edited without touching code**.

> **Train Hard. Fight Strong.**

---

## Table of contents

1. [What is included](#what-is-included)
2. [Tech stack](#tech-stack)
3. [Quick start (local)](#quick-start-local)
4. [Environment variables](#environment-variables)
5. [Admin access and roles](#admin-access-and-roles)
6. [Project structure](#project-structure)
7. [Scripts](#scripts)
8. [Managing content without code](#managing-content-without-code)
9. [PDF catalogs](#pdf-catalogs)
10. [Product photos and placeholder images](#product-photos-and-placeholder-images)
11. [Security](#security)
12. [Testing](#testing)
13. [Deployment and GitHub setup](#deployment-and-github-setup)
14. [Known limitations](#known-limitations)

---

## What is included

### Public storefront

| Area | Details |
| --- | --- |
| **Homepage** | Hero carousel, “Train Hard. Fight Strong.”, marquee ticker, featured collections, new arrivals, promo banners, campaign band, Build Your Kit, PDF catalogs, reviews, showcase, blog, newsletter |
| **Shop** | Nine categories (boxing gloves, hand wraps, punching bags, head guards, mouth guards, apparel, shoes, gym equipment, accessories), search, filters (category, size, colour, price, in-stock, sale), sorting, pagination, catalog download strip |
| **Product pages** | Multiple photos with click-to-zoom, price / sale price, sizes, colours, live stock, specifications, delivery & returns, reviews with submission form, related products, add to bag, wishlist |
| **Cart & checkout** | Slide-over bag and full cart page, quantity controls, promo codes, shipping method, payment options (cash on delivery, bank transfer, card demo), server-side pricing, order confirmation with access token, order tracking |
| **Build Your Kit** | Choose a training level → recommended bundles with built-in savings |
| **PDF catalogs** | Five seeded catalogs (main, boxing gloves, gym equipment, wholesale, seasonal offers), newest first with one featured, in-browser preview (PDF.js) plus desktop/mobile download, download counter |
| **Content** | About, Contact (form + WhatsApp + socials + location + FAQ), Blog / Training with categories, Showcase (fighters, trainers, gyms, events, sponsors), Policies |
| **Accounts** | Register / sign in, password reset, order history, profile, wishlist sync, track order without an account |
| **Extras** | Live search, wishlist, floating WhatsApp button, responsive across mobile / tablet / desktop |

### Admin dashboard (`/admin`)

Separate login, role-based permissions, and a generic CRUD interface driven by declarative resource definitions in `src/lib/admin/resources.ts`.

- **Products** — create, edit, duplicate, hide, delete; prices, sale prices, SKUs, sizes, colours, categories, stock, descriptions, specs, photos
- **Categories**, **bundles**, **kit levels**, **discount codes**, **campaigns / seasonal offers**
- **Orders** — status (pending, confirmed, shipped, delivered, cancelled), payment status, carrier, tracking number, notes, status history, customer emails
- **Customers**, **messages**, **newsletter subscribers**, **reviews** (approve / feature)
- **Content** — homepage banners, blog, showcase, FAQs, policies
- **PDF catalogs** — titles, descriptions, visibility, featured flag, product filter, upload your own PDF or regenerate from products, download counts
- **Site settings** — brand, logo, homepage text, contact details, social links, shipping rates, payment options, SEO, low-stock threshold
- **Analytics** — revenue, average order, customers, catalog downloads, sales and download charts, recent orders, low stock, best sellers, orders by status
- **Notifications** — new orders, low inventory, reviews, messages
- **Admin users** — multiple accounts with roles (owner, manager, content, support)
- **Uploads** — images (auto-resized to JPEG) and PDFs, validated by file signature
- **Email outbox** — every transactional email is stored even without SMTP

---

## Tech stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS with brand tokens — `ink` (black/charcoal, ~70%), `bone` (off-white, ~20%), `blood` (red accent, ~10%)
- **Fonts:** Barlow Condensed (display) and Inter (body), self-hosted via `@fontsource`
- **Database:** SQLite through `better-sqlite3` (WAL mode, foreign keys)
- **Auth:** `jose` JWT sessions in HTTP-only cookies, scrypt password hashing, password reset tokens
- **Validation:** `zod` on every API route
- **PDF:** `pdfkit` generates catalogs, `pdfjs-dist` renders the in-browser preview
- **Images:** `sharp` for upload processing and the seed pipeline
- **Email:** `nodemailer` (optional SMTP) with a built-in outbox fallback
- **Icons:** `lucide-react`

---

## Quick start (local)

**Requirements:** Node.js 20.9+ (22 recommended) and npm. On Linux, `better-sqlite3` may need build tools (`python3`, `make`, `g++`) if a prebuilt binary is not available for your platform.

```bash
# 1. Install dependencies
npm install

# 2. (optional) copy the environment template and edit it
cp .env.example .env

# 3. Create the database, seed placeholder content and build the PDF catalogs
npm run setup

# 4. Start the development server on http://localhost:3000
npm run dev
```

- Storefront: <http://localhost:3000>
- Admin: <http://localhost:3000/admin>

The database seeds itself automatically on first boot, so step 3 is optional — it only pre-builds the catalog PDFs and prints the admin credentials.

### Default credentials (change them immediately)

| Account | Email | Password |
| --- | --- | --- |
| Store owner (admin) | `admin@gaabasport.com` | `GaabaAdmin!2026` |
| Demo customer | `fighter@example.com` | `GaabaFighter!2026` |

The owner email and password come from `ADMIN_EMAIL` / `ADMIN_PASSWORD` on first seed. After the first login, change the password under **Admin → System → Admin users**.

### Development storage

`.env.development` sets `STORAGE_DIR=.cache/storage` so the SQLite database and uploads stay outside Next.js’ file watcher. In production the default is `./storage`. Both paths are git-ignored.

---

## Environment variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `AUTH_SECRET` | **Yes in production** | generated and stored next to the database | Signs session tokens. Use at least 32 random characters (`openssl rand -hex 32`). |
| `NEXT_PUBLIC_SITE_URL` | Recommended | `http://localhost:3000` | Public URL used in metadata and email links. |
| `STORAGE_DIR` | Recommended | `storage` | Directory for `gaaba.db` and `uploads/`. Point this at a persistent volume. |
| `AUTO_SEED` | No | `1` | Seeds placeholder content on first boot. Set `0` to disable. |
| `ADMIN_EMAIL` | No | `admin@gaabasport.com` | Owner account created on first seed. |
| `ADMIN_PASSWORD` | No | `GaabaAdmin!2026` | Owner password created on first seed. |
| `DEMO_CUSTOMER_PASSWORD` | No | `GaabaFighter!2026` | Password for the demo customer created on first seed. |
| `SMTP_HOST` | No | – | Enables real email delivery. Without it, emails are stored in the admin outbox. |
| `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | No | `587` / – / – / – | SMTP details. |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | No | – | Reserved for a live card gateway. Card checkout runs in demo mode without them. |

Never commit `.env` files. Only `.env.example` is tracked.

---

## Admin access and roles

The admin dashboard lives at `/admin` with its own login and is not linked from the public navigation. Sessions are re-checked against the database on every request, so deactivating an account or changing a password invalidates existing sessions immediately.

| Role | Access |
| --- | --- |
| **Owner** | Everything, including admin users and the email outbox |
| **Store Manager** | All store resources except admin users |
| **Content Editor** | Dashboard, banners, blog, showcase, FAQs, policies, kit levels, catalogs, reviews, notifications |
| **Support & Fulfillment** | Dashboard, orders, customers, reviews, messages, newsletter, notifications |

Permissions are defined in `src/lib/permissions.ts` and enforced on the server for every admin API route.

---

## Project structure

```
src/
  app/
    (store)/                 Public storefront pages (home, shop, product, cart, checkout, …)
    admin/                   Admin login, password reset and dashboard
    api/                     Public API routes (search, orders, catalogs, auth, account, …)
    api/admin/               Protected admin API routes (generic CRUD, uploads, orders, settings)
    layout.tsx, globals.css  Root layout, fonts, brand styles
  components/
    admin/                   Admin shell, resource manager, dynamic forms, charts
    brand/, layout/, ui/     Logo, header, footer, WhatsApp button, shared UI
    cart/, wishlist/         Client state (localStorage + account sync) and drawer
    catalog/, kit/, order/   PDF viewer, kit builder, order views
    home/, product/, shop/   Homepage hero, product cards/gallery, shop filters
    forms/                   Newsletter and contact forms
  lib/
    admin/                   Resource definitions, validation, save/delete hooks
    data/                    Product, content, catalog, order and admin queries
    schema.ts                Idempotent SQLite schema
    seed-data.ts, seed.ts    Placeholder content and seeding
    auth.ts, password.ts     Sessions, RBAC, password hashing and reset tokens
    settings.ts              Editable site settings with defaults
    catalog-pdf.ts           PDF catalog generator
    serve.ts                 Range/ETag file serving for media and PDFs
scripts/                     setup, seed, catalog generation, image pipeline, smoke test
public/seed/                 Placeholder product and hero images
docs/                        Deployment and admin guides
```

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server on `0.0.0.0:3000` |
| `npm run build` / `npm start` | Production build and server |
| `npm run setup` | Creates the database, seeds placeholder content, builds all catalog PDFs, prints admin credentials |
| `npm run seed` | Full re-seed (resets products, orders, settings and admin users) |
| `npm run generate:catalogs` | Rebuilds every generated PDF catalog from the current products |
| `npm run optimize:images` | Converts raw photos in `.cache/raw/` into optimised product images in `public/seed/products/` |
| `npm run smoke` | HTTP end-to-end test against a running server (see [Testing](#testing)) |
| `npm run typecheck` / `npm run lint` | TypeScript and ESLint checks |

---

## Managing content without code

Everything below is edited from the admin dashboard:

- **Products, prices, sale prices, SKUs, sizes, colours, stock, photos, specs** → Admin → Catalog → Products
- **Categories and homepage collection tiles** → Admin → Catalog → Categories
- **Homepage hero and promo banners** → Admin → Content → Homepage banners
- **Headlines, brand name, logo, contact details, social links, shipping rates, payment options, SEO** → Admin → System → Site settings
- **Discount codes, campaigns, bundles, kit levels** → Admin → Sales
- **Blog articles, showcase entries, FAQs, policies, reviews** → Admin → Content
- **Catalog titles, descriptions, visibility, featured flag, PDF files** → Admin → Catalog → PDF catalogs
- **Orders, customers, messages, newsletter** → Admin → Sales / People
- **Admin accounts and roles** → Admin → System → Admin users

See [`docs/ADMIN_GUIDE.md`](docs/ADMIN_GUIDE.md) for a step-by-step walkthrough.

---

## PDF catalogs

Catalogs are generated with `pdfkit` (A4: cover → ordering terms → two products per page → contact page) and stored in `STORAGE_DIR/uploads/catalogs/`.

- **Generated catalogs** — choose a product filter (`all`, a category, `equipment`, `sale`, `wholesale`) and click **Regenerate PDF**, or run `npm run generate:catalogs`.
- **Uploaded catalogs** — upload your own PDF in the catalog form; it replaces the generated file and is never overwritten by regeneration.
- **Wholesale mode** — uses retail price minus `system.wholesale_discount`% with an MOQ of 12.
- **Public access** — “Download Catalog” buttons in the header, homepage and shop; the `/catalogs` page lists every visible catalog newest first with the featured one highlighted, and opens an in-browser PDF.js preview.

Generated files are rebuilt automatically in the background if they are missing.

---

## Product photos and placeholder images

The repository ships with 24 placeholder products. Nine use generated photos and fifteen use branded illustrations; all of them are meant to be replaced.

**Option 1 — upload in the admin (recommended).** Open the product, use **Photos → Upload photos**. Images are validated, converted to JPEG and resized to 2000 px on the longest side.

**Option 2 — bulk pipeline.** Drop raw images into `.cache/raw/` named after the product slug (for example `pro-fight-gloves.png`), then run:

```bash
npm run optimize:images
```

This writes three optimised files per product into `public/seed/products/` (`-1` main 1200×900, `-2` square 900×900, `-3` detail crop). Re-run `npm run seed` to attach them to the seeded products.

**Image guidelines:** 4:3 or square, at least 1200 px wide, product on a plain off-white or dark background, no text overlays.

---

## Security

- HTTP-only, `SameSite=Lax`, `Secure` (in production) session cookies signed with HS256
- scrypt password hashing with per-user salts and constant-time comparison
- Password reset via single-use, hashed, one-hour tokens
- Role-based access control on every admin route; admin sessions expire after 12 hours
- Zod validation on all inputs; parameterised SQL everywhere
- Same-origin checks on state-changing requests, honeypot and rate limiting on public forms and login
- Upload validation by file signature (JPEG / PNG / WebP / GIF / PDF), size limits, path-traversal protection on media serving
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), `X-Powered-By` disabled
- Stock and prices are always re-calculated server-side at checkout

Before going live: set a strong `AUTH_SECRET`, change the owner password, enable HTTPS, and configure SMTP if you want real password-reset emails.

---

## Testing

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint
npm run build       # Production build
```

End-to-end HTTP smoke test (108 checks) against a running server:

```bash
npm run build && npm start      # terminal 1
npm run smoke                   # terminal 2
```

It covers every public page, search, media serving and path traversal, catalog download and regeneration, promo codes, newsletter, contact and review submission, checkout, order tracking, customer registration, wishlist, password reset, admin authentication, RBAC, product CRUD, uploads, settings, orders and notifications. It creates a few records; run `npm run seed` afterwards for a pristine demo database.

Set `BASE_URL`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` to test another environment.

---

## Deployment and GitHub setup

Full instructions are in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). In short:

1. Push this repository to GitHub (never commit `.env`, `storage/` or `.cache/`).
2. Choose a host with a **persistent disk** (Render, Railway, Fly.io, a VPS, or Docker) — SQLite and uploads live on disk.
3. Set `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, `STORAGE_DIR` and the admin credentials.
4. Build with `npm ci && npm run build`, start with `npm start`, and run `npm run setup` once.
5. Point your domain at the service and enable HTTPS.

A `Dockerfile`, `docker-compose.yml` and a GitHub Actions CI workflow are included.

---

## Known limitations

- **Card payments run in demo mode.** Cash on delivery and bank transfer are fully functional; a live gateway (for example Stripe) must be wired in before accepting real card payments.
- **SQLite is single-instance.** Do not run multiple replicas against the same database file. For multi-instance deployments, migrate `src/lib/db.ts` and the queries to PostgreSQL.
- **Email requires SMTP.** Without `SMTP_HOST`, password-reset and order emails are only written to the admin outbox.
- **Shipping and tax are flat-rate** and configured in Site settings; no carrier or tax-service integration.
- **Placeholder content.** Product copy, reviews, athletes, gyms and events are examples and should be replaced from the admin.
