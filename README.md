# MALABAR DOCK — Coastal Streetwear Storefront

Built with **Next.js (App Router, plain `.js` / `.jsx`)**, **Tailwind CSS**, **Supabase**, and **Cloudinary**, featuring a manual **UPI QR + UTR + Screenshot** payment flow and an **Admin Dashboard**.

## Quick Setup Guide

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.local.example` to `.env.local` and fill in your credentials:
- **Supabase** (`Project Settings -> API`):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (keep secret, server-only)
- **Cloudinary** (`Settings -> Upload -> Upload presets` -> Add an **Unsigned** preset):
  - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
  - `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`
- **Admin & UPI**:
  - `ADMIN_SECRET_PIN` (your secret PIN to unlock `/admin`)
  - `NEXT_PUBLIC_UPI_ID` (e.g. `yourname@okaxis`)
  - `NEXT_PUBLIC_UPI_NAME` (`Malabar Dock`)

### 3. Create Supabase Tables
Open **Supabase Dashboard -> SQL Editor -> New Query**, paste the contents of `supabase/schema.sql`, and click **Run**.

### 4. Add Your UPI QR Code
Save your GPay / PhonePe / Paytm QR image as:
`public/upi-qr.png`

### 5. Run the Website
```bash
npm run dev
```
- Storefront: `http://localhost:3000`
- Checkout: `http://localhost:3000/checkout`
- Track Order: `http://localhost:3000/track`
- Admin Dashboard: `http://localhost:3000/admin`
# malabar-dock
# malabar-dock
