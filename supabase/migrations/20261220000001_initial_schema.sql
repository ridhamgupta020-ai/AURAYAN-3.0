-- AURAYAN Complete Scratch Rebuild
-- Migration 0001: Fresh PostgreSQL Schema (26 domain tables)
-- Strict Clean-Slate: Zero legacy tables or migrations referenced.

create extension if not exists "pgcrypto";

-- Enums
create type public.app_role as enum ('customer', 'admin', 'super_admin', 'operations');
create type public.fulfillment_status as enum (
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'return_requested',
  'returned'
);
create type public.payment_status as enum ('unpaid', 'pending_collection', 'collected', 'refunded');
create type public.note_layer as enum ('top', 'heart', 'base');
create type public.inventory_movement_type as enum ('restock', 'reservation', 'sale', 'release', 'adjustment', 'return');
create type public.discount_type as enum ('percentage', 'fixed');

-- 1. Profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  phone text,
  avatar_url text,
  newsletter_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. User Roles (never stored or trusted from client metadata)
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.app_role not null default 'customer',
  assigned_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- 3. Addresses
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  label text not null default 'Home',
  recipient_name text not null,
  phone text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'India',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Collections
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null,
  description text not null,
  accent_hex text not null default '#D4AF37',
  environment_theme text not null default 'obsidian',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Products
create table public.products (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid references public.collections (id) on delete set null,
  slug text not null unique,
  sku_prefix text not null unique,
  name text not null,
  subtitle text not null,
  concentration text not null default 'Extrait de Parfum',
  family text not null,
  intensity text not null default 'Intense',
  longevity text not null default '10–14 Hours',
  sillage text not null default 'Enveloping',
  season text[] not null default array['Autumn', 'Winter'],
  mood text[] not null default array['Evening', 'Ceremonial'],
  description text not null,
  story text not null,
  accent_hex text not null default '#D4AF37',
  bottle_hex text not null default '#171614',
  liquid_hex text not null default '#8a5a18',
  environment_hex text not null default '#080808',
  is_featured boolean not null default false,
  is_demo_asset boolean not null default true,
  is_active boolean not null default true,
  rating_avg numeric(3, 2) not null default 4.90 check (rating_avg >= 0 and rating_avg <= 5),
  review_count integer not null default 0 check (review_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Product Variants
create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  volume_ml integer not null check (volume_ml > 0),
  label text not null,
  price_cents integer not null check (price_cents > 0),
  compare_at_cents integer check (compare_at_cents is null or compare_at_cents >= price_cents),
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 7. Product Images
create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt_text text not null,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 8. Product Models (3D GLB/GLTF metadata + procedural fallback config)
create table public.product_models (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products (id) on delete cascade,
  glb_storage_path text,
  procedural_preset text not null,
  default_camera_pos numeric[] not null default array[0, 1.2, 5.2],
  supports_exploded_view boolean not null default true,
  supports_cap_animation boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 9. Fragrance Notes
create table public.fragrance_notes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  layer public.note_layer not null,
  note_name text not null,
  origin text not null default '',
  sort_order integer not null default 0
);

-- 10. Inventory
create table public.inventory (
  variant_id uuid primary key references public.product_variants (id) on delete cascade,
  quantity_on_hand integer not null default 0 check (quantity_on_hand >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  reorder_threshold integer not null default 5 check (reorder_threshold >= 0),
  updated_at timestamptz not null default now(),
  constraint inventory_reserved_lte_on_hand check (quantity_reserved <= quantity_on_hand)
);

-- 11. Inventory Movements
create table public.inventory_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  movement_type public.inventory_movement_type not null,
  quantity_delta integer not null,
  reference_order_id uuid,
  reason text not null,
  actor_id uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- 12. Carts
create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  updated_at timestamptz not null default now()
);

-- 13. Cart Items
create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts (id) on delete cascade,
  variant_id uuid not null references public.product_variants (id) on delete cascade,
  quantity integer not null check (quantity > 0 and quantity <= 20),
  added_at timestamptz not null default now(),
  unique (cart_id, variant_id)
);

-- 14. Wishlists
create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  updated_at timestamptz not null default now()
);

-- 15. Wishlist Items
create table public.wishlist_items (
  id uuid primary key default gen_random_uuid(),
  wishlist_id uuid not null references public.wishlists (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  added_at timestamptz not null default now(),
  unique (wishlist_id, product_id)
);

-- 16. Coupons
create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  description text not null default '',
  discount_type public.discount_type not null,
  discount_value integer not null check (discount_value > 0),
  min_subtotal_cents integer not null default 0 check (min_subtotal_cents >= 0),
  max_uses integer,
  used_count integer not null default 0 check (used_count >= 0),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 17. Orders (strictly separates payment_status and fulfillment_status)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references public.profiles (id) on delete restrict,
  idempotency_key text not null unique,
  payment_method text not null default 'cash_on_delivery' check (payment_method = 'cash_on_delivery'),
  payment_status public.payment_status not null default 'unpaid',
  fulfillment_status public.fulfillment_status not null default 'pending',
  subtotal_cents integer not null check (subtotal_cents >= 0),
  discount_cents integer not null default 0 check (discount_cents >= 0),
  shipping_cents integer not null default 0 check (shipping_cents >= 0),
  total_cents integer not null check (total_cents >= 0),
  coupon_code text references public.coupons (code),
  shipping_snapshot jsonb not null,
  customer_note text,
  cancellation_reason text,
  return_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 18. Order Items
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  variant_id uuid not null references public.product_variants (id) on delete restrict,
  product_name_snapshot text not null,
  variant_label_snapshot text not null,
  sku_snapshot text not null,
  unit_price_cents integer not null check (unit_price_cents > 0),
  quantity integer not null check (quantity > 0),
  line_total_cents integer not null check (line_total_cents > 0)
);

-- 19. Order Status History
create table public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  from_status public.fulfillment_status,
  to_status public.fulfillment_status not null,
  note text not null default '',
  changed_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

-- 20. Shipments (no fake courier data generated; populated only when dispatched)
create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders (id) on delete cascade,
  carrier_name text,
  tracking_reference text,
  dispatched_at timestamptz,
  delivered_at timestamptz,
  updated_at timestamptz not null default now()
);

-- 21. Reviews
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text not null,
  body text not null,
  is_verified_purchase boolean not null default false,
  is_approved boolean not null default true,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

-- 22. Notifications
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  message text not null,
  category text not null default 'order',
  order_id uuid references public.orders (id) on delete set null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 23. Newsletter Subscribers
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  subscribed_at timestamptz not null default now(),
  is_active boolean not null default true
);

-- 24. Contact Messages
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_review', 'resolved')),
  created_at timestamptz not null default now()
);

-- 25. Audit Logs
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 26. Website Settings
create table public.website_settings (
  key text primary key,
  value jsonb not null,
  description text not null default '',
  updated_by uuid references public.profiles (id),
  updated_at timestamptz not null default now()
);

-- Performance indexes
create index idx_products_collection on public.products (collection_id);
create index idx_products_active on public.products (is_active, is_featured);
create index idx_variants_product on public.product_variants (product_id);
create index idx_notes_product on public.fragrance_notes (product_id);
create index idx_orders_user on public.orders (user_id, created_at desc);
create index idx_orders_number on public.orders (order_number);
create index idx_order_items_order on public.order_items (order_id);
create index idx_order_history_order on public.order_status_history (order_id, created_at desc);
create index idx_notifications_user on public.notifications (user_id, is_read, created_at desc);
create index idx_inventory_movements_variant on public.inventory_movements (variant_id, created_at desc);
create index idx_audit_logs_entity on public.audit_logs (entity_type, entity_id);
