-- ============================================================================
-- MALABAR DOCK — Supabase Database Schema
-- Run this entire file inside your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  price INTEGER NOT NULL CHECK (price > 0),
  category TEXT NOT NULL DEFAULT 'Tees',
  sizes TEXT[] NOT NULL DEFAULT ARRAY['S', 'M', 'L', 'XL'],
  image_url TEXT NOT NULL,
  in_stock BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Orders Table (Manual UPI QR + UTR + Screenshot Verification)
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_code TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT DEFAULT '',
  shipping_address TEXT NOT NULL,
  items JSONB NOT NULL,
  total_amount INTEGER NOT NULL CHECK (total_amount > 0),
  utr_number TEXT NOT NULL UNIQUE,
  screenshot_url TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'verified', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Anyone visiting the store can read available products
DROP POLICY IF EXISTS "Public can view products" ON products;
CREATE POLICY "Public can view products"
  ON products
  FOR SELECT
  USING (true);

-- Note: Orders and Admin product updates are handled securely by Next.js API
-- routes using SUPABASE_SERVICE_ROLE_KEY, so public direct access to orders stays locked.

-- 4. Starter Sample Products (optional — feel free to edit or delete in /admin)
INSERT INTO products (name, description, price, category, sizes, image_url, in_stock)
VALUES
  (
    'Dockyard Heavy Tee — Obsidian',
    '260 GSM drop-shoulder boxy tee with distressed Malabar Dock back print.',
    1299,
    'Tees',
    ARRAY['S', 'M', 'L', 'XL'],
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    true
  ),
  (
    'Signal Orange Box Hoodie',
    '420 GSM French terry oversized hoodie built for coastal nights.',
    2499,
    'Hoodies',
    ARRAY['M', 'L', 'XL'],
    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
    true
  ),
  (
    'Harbour Utility Cargo',
    'Relaxed wide-leg ripstop cargo trousers with twin dock pockets.',
    2199,
    'Cargos',
    ARRAY['S', 'M', 'L', 'XL'],
    'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=900&q=80',
    true
  ),
  (
    'Coastal Crest Washed Cap',
    '6-panel pigment-washed cotton twill cap with embroidered anchor mark.',
    799,
    'Caps',
    ARRAY['ONE SIZE'],
    'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=900&q=80',
    true
  )
ON CONFLICT DO NOTHING;
