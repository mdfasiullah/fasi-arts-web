# Fasi Arts — Liquid Glass Art Gallery (Two Webs)

A production-grade **two-web architecture** for an artist to sell original paintings
and museum-grade prints:

| Web                 | Location                        | Port | Purpose                          |
| ------------------- | ------------------------------- | ---- | -------------------------------- |
| **Customer Web**    | `C:\Fasi Arts Project` (root)    | 3000 (3002 for QA) | Gallery, originals, prints, posters, ratings & feedback, bag & WhatsApp checkout |
| **Admin Portal**    | `admin-portal/`                 | 3001 | Private ops console: artworks, posters, sizes, prices, statuses, reviews, orders, mobile-OTP password reset |

Both webs share one SQLite database (WAL mode) and one uploads directory, with
instant cache revalidation hooks between them. Every order is confirmed personally
via **WhatsApp** — the single purchase channel.

![Stack](https://img.shields.io/badge/Next.js-16-black) ![Drizzle](https://img.shields.io/badge/Drizzle%20ORM-SQLite%20(libSQL)-green) ![Tailwind](https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8)

---

## ✨ Design Language — Liquid Glass

Shared across both webs, each with a unique personality:

- **Fonts** — Montserrat (bold display) + League Spartan (body).
- **Colors** — Titles `#C11E20` · Subtitles `#D26D6F` · Backgrounds `#131313` / `#394249` · Layouts & body `#D2CDCB`.
- **Glass surfaces** — backdrop-blur panels, specular edge highlights, animated sheens.
- **Smooth motion** — framer-motion spring drawers, staggered entrances, hover glows.
- Bold minimalism: heavy uppercase headings, generous whitespace, zero clutter.

---

## 🛍️ Customer Web Features

- **Bold gallery home** — featured works, prints pitch, WhatsApp promise, glass cards.
- **Collection explorer** — category filters, live search, availability filter, price sorting.
- **Originals + Prints + Posters** — artworks sell as **Originals** and **museum prints**
  (A5 → A1); a dedicated `/posters` catalog sells collector poster editions in three
  admin-managed sizes (12×18, 18×24, 24×36 in). Every variant uses the same bag →
  WhatsApp flow with server-side INR/USD pricing.
- **Artwork & Poster pages** — variant / size pills, lightbox, specs strip, instant
  WhatsApp order form, plus **Style This Wall** (interactive wall-tone + frame previewer).
- **Bag with real buying flow** — a bold two-step Buy (Review → Your Details →
  Place Order) mixing originals, prints & posters, checked out as ONE WhatsApp order
  with a single Order Reference (`FA-XXXXXX`).
- **Ratings & Feedback** — star ratings, breakdown bars, written comments, and up to
  3 customer photos per review (Sharp WebP-optimized), with photo lightbox.
- **Unique touches** — Curator's Pick "Surprise me" spotlight, liquid-glass sheens,
  staggered spring motion, hero count-up metrics.
- **Dual currency** — ₹ INR / $ USD one-tap toggle, persisted.
- **WhatsApp confirm modal** — formatted message (< 1500 chars) + copy fallback.
- **No commissions, no custom studio** — pure catalog selling, WhatsApp concierge.

## 🖥️ Admin Portal Features

- **Branded ops console** (`FASI STUDIO OPS`) — same liquid-glass system, unique layout.
- **Artworks** — add (with Sharp WebP-optimized upload), update prices inline,
  toggle featured / prints-available, switch status (available / reserved / sold), remove.
- **Posters** — full CRUD: edition code, theme, edition type/size, featured/active toggles,
  image upload; changes go live on the customer web immediately.
- **Print Sizes** — unified print + poster size/price matrix with kind, dimensions,
  ₹/$ prices, paper stock, active toggle, sort order.
- **Reviews** — moderate collector ratings, comments & photos (approve / hide / delete).
- **Orders inbox** — every WhatsApp-bound order with line items (original / print / poster +
  size), totals, and status pipeline (pending → confirmed → in progress → completed / cancelled).
- **Forgot password by mobile OTP** — `/login` → Forgot password → registered mobile
  number → 6-digit OTP (10-min TTL, 5 attempts, single-use) → new password; resets all
  active sessions. SMS delivered via `OTP_SMS_WEBHOOK_URL`; local dev mode displays the
  OTP in-app when no gateway is configured.
- **Metrics dashboard** — 8 live tiles covering both catalogs, availability, sizes, orders & reviews.
- **Auto-revalidation** — every mutation pings the customer web's
  `/api/revalidate` (secret-header protected) so catalog changes appear instantly.

---

## 🏗️ Tech Stack

| Layer      | Choice                                          |
| ---------- | ----------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack, RSC)         |
| Styling    | Tailwind CSS 4 (`@theme inline` design tokens)  |
| Database   | SQLite via libSQL client + Drizzle ORM (WAL)     |
| Validation | Zod                                             |
| Icons      | lucide-react                                    |
| Motion     | framer-motion                                   |
| Imaging    | Sharp (upload → WebP re-encode)                 |
| Fonts      | next/font (Montserrat, League Spartan)          |

---

## 🚀 Getting Started

```bash
# ── Customer Web (root) ─────────────────────────────
npm install
cp .env.example .env        # configure values (see below)
npm run db:setup            # push schema + seed artworks & print sizes
npm run dev                 # http://localhost:3000

# ── Admin Portal (separate web) ─────────────────────
cd admin-portal
npm install
cp .env.example .env        # portal config (shares DB + secrets)
npm run dev                 # http://localhost:3001
```

### Customer Web Scripts

| Script             | Purpose                              |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Development server                   |
| `npm run build`    | Production build (Turbopack)         |
| `npm run start`    | Serve production build               |
| `npm run typecheck`| TypeScript strict check              |
| `npm run db:setup` | Push schema + seed demo catalog      |

### Admin Portal Scripts

| Script             | Purpose                              |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Development server (port 3001)       |
| `npm run build`    | Production build                     |
| `npm run start`    | Serve production build (port 3001)   |
| `npm run typecheck`| TypeScript strict check              |

---

## 🔐 Environment Variables

**Customer Web (`.env`)**

```
DATABASE_URL=file:./data/fasi-arts.db
SESSION_SECRET=...          # HMAC secret for admin sessions
ADMIN_USERNAME=admin
ADMIN_PASSWORD=...          # Admin Portal sign-in password
WHATSAPP_NUMBER=919999999999
NEXT_PUBLIC_SITE_URL=https://your-domain.com
REVALIDATE_SECRET=...       # shared with the Admin Portal
# DATABASE_AUTH_TOKEN=      # only for remote libSQL/Turso
```

**Admin Portal (`admin-portal/.env`)**

```
DATABASE_URL=file:../data/fasi-arts.db   # SAME database file
ADMIN_USERNAME=admin
ADMIN_PASSWORD=...                       # same credentials
SESSION_SECRET=...                       # same secret
REVALIDATE_SECRET=...                    # matches customer web
CUSTOMER_APP_URL=http://localhost:3002
ADMIN_PHONE=919876543210                # registered mobile for OTP password reset
OTP_SMS_WEBHOOK_URL=                     # POST { phone, message, code } to your SMS gateway
OTP_SMS_API_KEY=                         # optional Bearer token for the gateway
ADMIN_OTP_DEV_MODE=true                  # local review only; set false in production
COOKIE_SECURE=false                      # true on HTTPS production
```

> **OTP production setup:** set `ADMIN_OTP_DEV_MODE=false`, `COOKIE_SECURE=true`, and
> configure `OTP_SMS_WEBHOOK_URL` (your SMS provider endpoint receiving
> `{ phone, message, code }`). Dev OTP display is disabled whenever an SMS webhook or
> `COOKIE_SECURE=true` is configured.

Never commit `.env` — `.env.example` documents every variable in both webs.

---

## 📁 Project Structure

```
C:\Fasi Arts Project\
├── src/                          # CUSTOMER WEB
│   ├── app/
│   │   ├── page.tsx              # Bold glass home (ISR)
│   │   ├── gallery/page.tsx      # Collection explorer
│   │   ├── artwork/[slug]/page.tsx
│   │   ├── api/                  # health, inquiries, revalidate, media
│   │   ├── sitemap.ts / robots.ts
│   │   └── not-found.tsx / loading.tsx
│   ├── components/               # GalleryProvider, Navbar, ArtworkCard,
│   │                             # BagDrawer (2-step Buy), WhatsAppConfirmModal…
│   ├── db/                       # Drizzle schema, client, seed
│   └── lib/                      # env, currency, whatsapp, security, catalog
├── admin-portal/                 # ADMIN PORTAL (separate web, port 3001)
│   └── src/                      # login, dashboard (artworks/sizes/orders),
│                                 # own API routes + revalidation hook
├── data/fasi-arts.db             # shared SQLite database (WAL)
├── storage/uploads/              # shared WebP image uploads
└── public/artworks/              # seeded demo artwork images
```

## 🛡️ Security Highlights

- Timing-safe admin auth; DB-backed sessions with HTTP-only, SameSite cookies.
- Zod validation on every API payload; per-IP rate limiting; origin (CSRF) checks.
- Server-side price resolution — the client never dictates prices; originals
  must be `available`, prints/poster sizes must be active, products must be active.
- Admin password stored as salted scrypt hash; OTP codes HMAC-hashed, expire in
  10 minutes, max 5 attempts, single-use, and invalidate all sessions on reset.
- Upload hardening: magic-byte sniffing + Sharp re-encode to WebP; media route
  restricted to the uploads directory.
- `/api/revalidate` guarded by a timing-safe shared secret header.
- Strict CSP, `X-Frame-Options: DENY`, `nosniff`, referrer & permissions policies.

## ⚡ Performance & Scale (1000+ users)

- SQLite **WAL mode** + `busy_timeout` + indexed queries (both webs share safely).
- `unstable_cache` server caching with tag + path revalidation (`artworks`,
  `posters`, `print-sizes`, `reviews`, `layout`) — the Admin Portal triggers instant refreshes.
- ISR (5 min) for home, gallery, and artwork pages.
- Rate limiting on all mutating endpoints.

---

## 📝 License

Open-source-first architecture. Artwork demo images are public-domain
(The Metropolitan Museum of Art, Open Access).
