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

## Deployment Guide

- **PostgreSQL:** Provision a managed PostgreSQL database on **Neon** or **Supabase** and copy the connection string to `DATABASE_URL`.
- **Backend (`backend/`):** Deploy on **Railway** or **Render** using `backend/Dockerfile` (runs `npx prisma migrate deploy && node dist/main`). Configure `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGINS`, `COOKIE_SECURE=true`, and `COOKIE_SAME_SITE=none` for cross-origin HTTPS cookies, then run `npx prisma db seed` once.
- **Public Website (`frontend/`):** Deploy on **Vercel** with root directory `frontend` and `NEXT_PUBLIC_API_URL=https://<your-api-domain>/api`.
- **Admin Dashboard (`admin/`):** Deploy on **Vercel** with root directory `admin` (uses `admin/vercel.json` SPA rewrite) and `VITE_API_URL=https://<your-api-domain>/api`.
