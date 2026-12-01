# Haire Trading PLC — Premium Website & Admin Platform

A bespoke, production-grade corporate and industrial food-ingredients web platform built for **Haire Trading PLC** in Ethiopia.

---

## Architecture Overview

```text
                    WEBSITE VISITORS
                           |
                           v
                    NEXT.JS WEBSITE
                           |
              +------------+------------+
              |                         |
              v                         v
        SUPABASE DATABASE          cPANEL SERVER
        (PostgreSQL)               (File & Image Storage)
              |                         |
        - Products & Categories     - Product Images (/assets/uploads/products)
        - Packaging Options         - Technical Documents (/assets/uploads/documents)
        - Customer Inquiries        - Company Assets (/assets/uploads/company)
        - Website Settings
        - Audit Logs
              |
              v
        SUPABASE AUTH
        - Administrator Authentication
        - Role-based Access Control (RLS)
        - Session Persistence
```

- **Frontend:** Next.js 16 (App Router), TypeScript (strict mode), Tailwind CSS v4, Lucide React icons
- **Animations:** GSAP 3 + ScrollTrigger for editorial entrances, Framer Motion for UI transitions and drawers (full `prefers-reduced-motion` compliance)
- **Database:** Supabase PostgreSQL with Row Level Security (RLS)
- **Authentication:** Supabase Auth exclusively (no custom password storage)
- **Storage:** cPanel server local filesystem (`assets/uploads/...`) — **No Supabase Storage used**
- **Hosting Target:** cPanel Node.js Application Manager / Cloud VPS

---

## Core Product Portfolio (Extracted from Actual Packaging)

1. **SUM Mandazy Baking Powder (`/products/baking-powder`):**
   - Manufactured in Ethiopia for making cakes, pastries, puddings, biscuits, and mandazis.
   - **Confirmed Packaging:** **15 g Sachet** (1 pack per 500 g flour), **100 g Box**, and **500 g Box**.
   - **Ingredients:** Corn Starch, Phosphate of Sodium, Bicarbonate of Soda.
2. **Sum Bicarbonate Baking Soda (`/products/baking-soda`):**
   - Food-grade Sodium Bicarbonate under the Haire / Sum Bicarbonate line (exact pack weights pending company confirmation).
3. **Sun-Instant Baker’s Dry Yeast (`/products/yeast`):**
   - **Confirmed Packaging:** **10 g Sachet** (packaged in a protective atmosphere; mix directly with 1.5 to 2 kg flour).
   - **Ingredients:** *Saccharomyces cerevisiae*, emulsifier: sorbitan monostearate (E491).
4. **SUNMIX Bread Improver (`/products/bread-improver`):**
   - Made in Ethiopia for local bread recipes at **0.5% usage (500 g per 100 kg flour)**.
   - **Confirmed Packaging:** **500 g Pouch**.
   - **Ingredients:** Maize flour, Wheat flour, Ascorbic acid, Enzymes.
5. **SUM Corn Starch (`/products/corn-starch`):**
   - 100% Pure Edible Corn Starch (1 tbsp equals the thickening of 2 tbsp flour).
   - **Confirmed Packaging:** **400 g Box** (`Net: 400g`).

> **Integrity Note:** No fake certifications, unverified facility capacities, or invented client testimonials are published. Missing corporate contact details (email and exact street address) remain marked for confirmation in the admin dashboard.

---

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js `v20+` or `v24+`
- npm `v10+`

### 2. Environment Configuration
Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your Supabase project credentials in `.env`:
```env
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_your-publishable-key"
SUPABASE_SECRET_KEY="sb_secret_your-secret-key"

NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

CPANEL_UPLOAD_DIRECTORY="./public/assets/uploads"
CPANEL_PUBLIC_ASSET_BASE_URL="/assets/uploads"
```

### 3. Initialize Supabase Database
1. Open your Supabase Dashboard SQL Editor.
2. Run `supabase/schema.sql` to create all tables, indexes, and Row Level Security (RLS) policies.
3. Run `supabase/seed.sql` to populate default categories, products, packaging options, and settings.

### 4. Run Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to view the public website.  
Visit [http://localhost:3000/admin](http://localhost:3000/admin) to access the staff portal.

---

## cPanel Deployment Guide

This application is engineered specifically for cPanel Node.js hosting environments.

### Step 1: Prepare the cPanel Environment
1. Log in to your cPanel account.
2. Locate **Software** -> **Setup Node.js App** (or **Application Manager**).
3. Click **Create Application**:
   - **Node.js version:** Select `20.x` or higher.
   - **Application mode:** `Production`
   - **Application root:** `nextjs-app` (e.g. `/home/USERNAME/nextjs-app`)
   - **Application URL:** your domain or subdomain (e.g. `hairetrading.com`)
   - **Application startup file:** `server.js` or `node_modules/next/dist/bin/next`

### Step 2: Configure cPanel File Storage Directory
Create the dedicated storage directory on the server disk:
```text
/home/USERNAME/public_html/assets/uploads/
    products/
    categories/
    documents/
    company/
```
Set directory permissions to `755` so Apache can serve public uploads and the Node.js application can write new files.

### Step 3: Set cPanel Environment Variables
In the cPanel Node.js Application interface, add the following environment variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `NEXT_PUBLIC_SITE_URL=https://www.hairetrading.com`
- `CPANEL_UPLOAD_DIRECTORY=/home/USERNAME/public_html/assets/uploads`
- `CPANEL_PUBLIC_ASSET_BASE_URL=https://www.hairetrading.com/assets/uploads`

### Step 4: Build and Deploy
1. Upload the application files to `/home/USERNAME/nextjs-app`.
2. Run in the cPanel terminal:
   ```bash
   npm install --production=false
   npm run build
   ```
3. Click **Restart Application** in cPanel.

---

## Supabase Auth & Administrator Setup

1. In Supabase Dashboard, go to **Authentication** -> **Sign In / Providers** (User Signups) and **disable "Allow new users to sign up"** so public visitors cannot self-register.
2. Go to **Authentication** -> **Users**.
3. Click **Add User** -> **Create User**:
   - Email: `admin@hairetrading.com`
   - Password: Choose a secure password (at least 12 characters).
   - Auto-confirm user: **Enabled**.
4. Now sign in at `/admin/login` using those credentials. Any authenticated Supabase Auth user is automatically synchronized into `public.admin_profiles` on first sign-in without running manual SQL.

---

## Company Information Required Prior to Launch

| Field | Current Value / Placeholder | Action Needed from Haire Trading PLC |
| :--- | :--- | :--- |
| **Official Phone Numbers** | `+251 930 12 69 69 / +251 930 33 69 69` | Confirmed directly from packaging (verify if additional lines exist). |
| **Official Email** | `inquiries@hairetrading.com [Company to confirm]` | Provide official corporate inquiry receiving email. |
| **Physical Facility Address** | `Addis Ababa, Ethiopia [Street address pending confirmation]` | Provide exact street/sub-city factory & warehouse address. |
| **Baking Soda Package Weights** | `Sum Bicarbonate Box [To be confirmed]` | Confirm box net weight & wholesale carton units. |
| **Corn Starch Transparent PNG** | Extracted from real front photo (`photo_20`) | Optionally upload dedicated studio transparent PNG via Admin -> Assets. |
| **Certifications / Lab Reports** | *Disabled until verified* | Upload official food-safety certificates in Admin -> Assets. |

---

## Backup & Recovery Guidance

1. **Database Backups (Supabase):**
   - Supabase provides automated daily PostgreSQL WAL backups.
   - For manual export: Go to **Database** -> **Backups** or run `pg_dump` via connection pooling string.
2. **File Storage Backups (cPanel):**
   - Use cPanel **Backup Wizard** to download the `public_html/assets/uploads` directory.
   - Stored file paths in Supabase remain synchronized with the cPanel directory structure.
