# Huurbaken – German Real Estate Acquisition Platform

Huurbaken is a full-stack web platform for a fictional German real estate acquisition company that purchases rented residential properties and apartment buildings directly from property owners.

> **Demonstration Disclaimer:** Huurbaken (`Huurbaken Wohnimmobilien GmbH (Fictional Demo)`) is a fictional company. All contact details, addresses, and seeded records are for demonstration purposes only.

---

## Monorepo Architecture

```text
huurbaken/
├── frontend/   # Public Website (Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, next-intl)
├── admin/      # Internal Admin Portal (React, Vite, TypeScript, Tailwind CSS, TanStack Query, Recharts)
├── backend/    # REST API (NestJS, TypeScript, Prisma ORM, PostgreSQL, JWT + Refresh Token Rotation)
├── README.md
└── .gitignore
```

---

## Brand Identity

### Color Palette

| Color | Hex | Usage |
|---|---|---|
| Deep Navy | `#193747` | Primary brand, headings, admin sidebar, footer |
| Forest Green | `#456B58` | Accent, eyebrow labels, secondary highlights |
| Warm Ivory | `#F6F4EE` | Primary page background |
| Pure White | `#FFFFFF` | Cards, forms, content panels |
| Charcoal | `#292D2F` | Body copy |
| Muted Gold | `#B69A68` | Subtle accents, step numbers, brand mark highlights |
| Light Grey | `#E8E7E1` | Hairline borders and dividers |

### Typography

- **Headings:** `DM Sans` (`500`, `600`, `700`)
- **Body:** `Inter` (`400`, `500`, `600`)

### Brand Assets

- Full logo (dark text): [`frontend/public/brand/huurbaken-logo-dark.svg`](frontend/public/brand/huurbaken-logo-dark.svg)
- Full logo (light text): [`frontend/public/brand/huurbaken-logo-light.svg`](frontend/public/brand/huurbaken-logo-light.svg)
- Icon-only mark: [`frontend/public/brand/huurbaken-icon.svg`](frontend/public/brand/huurbaken-icon.svg)
- Favicon: [`frontend/public/favicon.svg`](frontend/public/favicon.svg), [`frontend/src/app/icon.svg`](frontend/src/app/icon.svg), [`admin/public/favicon.svg`](admin/public/favicon.svg)

---

## Technology Stack

### Public Website (`frontend/`)
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui (`Radix Accordion`, `Radix Dialog`, `Button`, `Input`, `Label`, `Textarea`)
- `next-intl` (Dutch `nl` default + English `en`)
- `react-hook-form` + `zod` validation
- `lucide-react` icons + `framer-motion` subtle scroll reveals

### Admin Dashboard (`admin/`)
- React 18 + Vite + TypeScript
- Tailwind CSS + shadcn/ui primitives
- React Router + TanStack Query
- `react-hook-form` + `zod`
- `recharts` (monthly inquiry bar chart & lead status distribution chart)

### Backend (`backend/`)
- NestJS 11 + TypeScript
- Prisma ORM 6 + PostgreSQL
- JWT Access Token + HTTP-Only Cookie Refresh Token Rotation & Reuse Detection
- `bcrypt` password hashing (12 rounds)
- `class-validator` + `class-transformer` + Joi environment validation
- Swagger UI (`/api/docs`)
- Helmet, CORS allowlist, and `@nestjs/throttler` rate limiting

---

## Environment Variables

Copy each `.env.example` to `.env` (or `.env.local` for Next.js) before running locally:

- `backend/.env.example` -> `backend/.env`
- `frontend/.env.example` -> `frontend/.env.local`
- `admin/.env.example` -> `admin/.env`

---

## Local Development Setup

### 1. Backend (`backend/`)

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

- API base URL: `http://localhost:4000/api`
- Swagger UI: `http://localhost:4000/api/docs`

### 2. Public Website (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

- Runs on `http://localhost:3000` (Dutch `/` default, English `/en`).

### 3. Admin Dashboard (`admin/`)

```bash
cd admin
npm install
npm run dev
```

- Runs on `http://localhost:5173`.
- Sign in using the seeded admin account configured in `backend/.env` (`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

---

## REST API Endpoints

### Authentication
- `POST /api/auth/login` — Authenticate admin, issue access token & HTTP-only refresh cookie
- `POST /api/auth/refresh` — Rotate refresh token and issue a new access token
- `POST /api/auth/logout` — Revoke refresh token and clear session cookie
- `GET /api/auth/me` — Retrieve authenticated admin account

### Public
- `GET /api/health` — Database & API health status
- `POST /api/leads` — Submit property acquisition inquiry
- `POST /api/contact` — Submit general contact message

### Admin (Bearer JWT Required)
- `GET /api/admin/dashboard` — Aggregated lead totals, status distribution, monthly inquiries, recent inquiries, and latest activity
- `GET /api/admin/leads` — Search, filter (`status`, `propertyType`, `dateFrom`, `dateTo`), sort, and paginate leads
- `GET /api/admin/leads/:id` — Lead detail, internal notes, and activity history
- `PATCH /api/admin/leads/:id` — Update lead details
- `PATCH /api/admin/leads/:id/status` — Update lead status (`NEW`, `CONTACTED`, `QUALIFIED`, `OFFER_SENT`, `COMPLETED`, `REJECTED`)
- `DELETE /api/admin/leads/:id` — Delete lead
- `POST /api/admin/leads/:id/notes` — Add internal note
- `GET /api/admin/profile` — Get admin profile
- `PATCH /api/admin/profile` — Update admin profile
- `PATCH /api/admin/change-password` — Change password and revoke active refresh sessions

---

## Verification & Testing Commands

```bash
# Backend build, unit tests, and E2E API tests
cd backend && npm run build && npm test && npm run test:e2e

# Frontend typecheck, lint, and production build
cd frontend && npm run typecheck && npx eslint src && npm run build

# Admin TypeScript check, Vite production build, and lint
cd admin && npm run build && npm run lint
```

---

## Deployment Guide (Vercel + PostgreSQL)

You can deploy Huurbaken on Vercel either as **one monolithic Vercel project** (using root `vercel.json` Vercel Services) or as **three independent Vercel projects** (`frontend/vercel.json`, `admin/vercel.json`, `backend/vercel.json`). `backend/Dockerfile` is also included for container deployments on Railway or Render.

### Option A: Single Monolithic Vercel Project (Root `vercel.json`)

Uses Vercel Services in [`vercel.json`](vercel.json) to serve everything under one domain (e.g. `https://huurbaken.vercel.app`):
- `/` → `frontend` (Next.js)
- `/admin` → `admin` (React + Vite built with `VITE_BASE_PATH=/admin/`)
- `/api/*` → `backend` (NestJS serverless adapter `backend/api/index.ts`)

1. Provision PostgreSQL (Neon or Supabase) and run migrations + seed once:
   ```bash
   cd backend
   DATABASE_URL="<production-postgres-url>" npx prisma migrate deploy
   DATABASE_URL="<production-postgres-url>" npx prisma db seed
   ```
2. Import the **root** repository in Vercel (`Root Directory`: `.`) and set Environment Variables:
   - `NODE_ENV=production`
   - `DATABASE_URL=<production-postgres-url>`
   - `JWT_ACCESS_SECRET=<strong-random-secret>`
   - `JWT_REFRESH_SECRET=<strong-random-secret>`
   - `CORS_ORIGINS=https://<your-domain>.vercel.app`
   - `COOKIE_SECURE=true`
   - `COOKIE_SAME_SITE=lax`
   - `NEXT_PUBLIC_API_URL=/api`
   - `NEXT_PUBLIC_SITE_URL=https://<your-domain>.vercel.app`
   - `VITE_API_URL=/api`

### Option B: Three Independent Vercel Projects

1. **PostgreSQL:** Run `npx prisma migrate deploy` and `npx prisma db seed` against your Neon/Supabase `DATABASE_URL`.
2. **Backend (`backend/`):** Vercel Root Directory `backend`, `NODE_ENV=production`, `DATABASE_URL`, JWT secrets, `CORS_ORIGINS=https://huurbaken.vercel.app,https://huurbaken-admin.vercel.app`, `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`.
3. **Public Website (`frontend/`):** Vercel Root Directory `frontend`, `NEXT_PUBLIC_API_URL=https://huurbaken-api.vercel.app/api`, `NEXT_PUBLIC_SITE_URL=https://huurbaken.vercel.app`.
4. **Admin Dashboard (`admin/`):** Vercel Root Directory `admin`, `VITE_API_URL=https://huurbaken-api.vercel.app/api`.
