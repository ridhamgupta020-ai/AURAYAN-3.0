# AURAYAN — Supabase & Google OAuth Setup Guide

## 1. Create a Fresh Supabase Project

Create a brand-new Supabase project to maintain complete isolation from any previous application.

1. In Supabase Dashboard, copy your **Project URL** and **Publishable (Anon) Key**.
2. Create a local `.env` file from `.env.example`:

```env
VITE_APP_NAME=AURAYAN
VITE_APP_URL=http://localhost:5173
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Never place `SUPABASE_SERVICE_ROLE_KEY` or Google OAuth client secrets in frontend code or `VITE_*` variables.

## 2. Run SQL Migrations

Using the Supabase CLI:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Migrations applied in order:
1. `20261220000001_initial_schema.sql` — 26 normalized PostgreSQL tables, enums, constraints, and indexes.
2. `20261220000002_rls_and_security.sql` — Row Level Security across all tables plus `product-media` and `product-models` storage policies.
3. `20261220000003_rpc_and_triggers.sql` — Profile auto-provisioning trigger, order status validator, transactional Cash on Delivery RPC (`create_cod_order`) with row-level inventory locks and idempotency keys, and admin progression RPC (`transition_order_status`).
4. `20261220000004_seed_demo_products.sql` — Demonstration collections, coupons, and settings.

## 3. Deploy Edge Functions

```bash
supabase functions deploy create-order
supabase functions deploy cancel-order
supabase functions deploy admin-update-order
supabase functions deploy validate-coupon
```

## 4. Configure Google OAuth

### Google Cloud Console
1. Create an OAuth 2.0 Client ID (Web application).
2. Add your Authorized JavaScript Origins:
   - `http://localhost:5173`
   - `https://YOUR_PRODUCTION_DOMAIN`
3. Add the Authorized Redirect URI:
   - `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

### Supabase Dashboard
1. Open **Authentication → Providers → Google**.
2. Paste your Google Client ID and Client Secret (stored securely inside Supabase, never in the frontend).
3. Under **Authentication → URL Configuration**:
   - Site URL: `https://YOUR_PRODUCTION_DOMAIN`
   - Additional Redirect URLs:
     - `http://localhost:5173/auth/callback`
     - `https://YOUR_PRODUCTION_DOMAIN/auth/callback`

## 5. Promote an Administrator

New accounts always receive the `customer` role via trigger. To assign `super_admin`, execute inside the Supabase SQL Editor:

```sql
insert into public.user_roles (user_id, role)
select id, 'super_admin' from public.profiles where email = 'admin@yourdomain.com'
on conflict (user_id, role) do nothing;
```
