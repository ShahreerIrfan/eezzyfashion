# EezzyFashion — Multi-Sheet Order Management System

A production-ready, multi-sheet order, product, and analytics management application built with Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma ORM, Auth.js, Zod, Lucide React, and Recharts.

## Features

- **Role-Based Access Control (Admin & Editor)** enforced on the server side with Auth.js + rate limiting.
- **Dynamic Multi-Sheet Management**: Create, rename, duplicate, archive sheets, and configure custom attributes per sheet without schema migrations.
- **Order Management Dashboard**: Search, All/Confirmed/Pending filters, date range & product filters, pagination, multi-product order drawer with BDT (৳) calculations, and Excel/CSV export.
- **Centralized Product Catalogue**: Shared across sheets with active/inactive status, historical price preservation, and CSV/Excel bulk import.
- **Product Mix & Analytics**: Per-sheet and combined admin analytics with daily trends and product-wise revenue.
- **Activity Logs**: Audit trail for sheet, order, product, and user changes.

## Local Setup

1. Copy `.env.example` to `.env` and configure `DATABASE_URL` and `AUTH_SECRET`.
2. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Run database migrations and seed initial admin + default sheets:
   ```bash
   npx prisma migrate dev --name init
   node --experimental-strip-types prisma/seed.ts
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Docker Deployment

```bash
docker compose up -d --build
```
# eezzyfashion
