# Huurbaken – Real Estate Acquisition Platform

Huurbaken is a full-stack web platform for a fictional German real estate acquisition company that purchases rented residential properties and apartment buildings directly from property owners.

## Architecture

This monorepo contains three independent applications:

```text
huurbaken/
├── frontend/   # Public website (Next.js App Router, TypeScript, Tailwind CSS, next-intl)
├── admin/      # Internal admin dashboard (React, Vite, TypeScript, TanStack Query, Recharts)
├── backend/    # REST API (NestJS, TypeScript, Prisma ORM, PostgreSQL, JWT)
├── README.md
└── .gitignore
```

## Technology Stack

- **Public Website (`frontend/`)**: Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Lucide React, React Hook Form, Zod, `next-intl` (NL default / EN), Framer Motion.
- **Admin Dashboard (`admin/`)**: React + Vite, TypeScript, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Recharts.
- **Backend API (`backend/`)**: NestJS, TypeScript, Prisma ORM, PostgreSQL, JWT + Refresh Token Rotation, `bcrypt`, `class-validator`, Swagger, Helmet, Rate Limiting (`@nestjs/throttler`).

## Brand Guidelines

- **Color Palette**:
  - Deep Navy: `#193747` (Primary brand)
  - Forest Green: `#456B58` (Accent)
  - Warm Ivory: `#F6F4EE` (Main background)
  - Pure White: `#FFFFFF` (Cards and sections)
  - Charcoal: `#292D2F` (Body text)
  - Muted Gold: `#B69A68` (Highlights)
  - Light Grey: `#E8E7E1` (Borders)
- **Typography**:
  - Headings: `DM Sans`
  - Body: `Inter`

## Environment Configuration

Copy the `.env.example` file in each application directory to `.env` (or `.env.local` for Next.js) and configure your environment variables:

- `backend/.env.example`
- `frontend/.env.example`
- `admin/.env.example`

## Local Development (Quick Start)

1. **Backend (`backend/`)**
   ```bash
   cd backend
   npm install
   npx prisma migrate dev
   npx prisma db seed
   npm run start:dev
   ```
   Swagger documentation is served at `/api/docs`.

2. **Public Website (`frontend/`)**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Admin Dashboard (`admin/`)**
   ```bash
   cd admin
   npm install
   npm run dev
   ```

## Milestones

- **01**: Project setup and GitHub configuration
- **02**: Backend setup and Prisma database
- **03**: Backend authentication
- **04**: Lead management APIs
- **05**: Public website layout and design system
- **06**: Homepage and responsive sections
- **07**: Dutch/English internationalization
- **08**: Property inquiry form integration
- **09**: Admin authentication
- **10**: Admin dashboard
- **11**: Lead management and analytics
- **12**: Testing, optimization and deployment
- **13**: Documentation and final release
