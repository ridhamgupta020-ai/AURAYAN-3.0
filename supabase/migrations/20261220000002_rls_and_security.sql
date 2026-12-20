-- AURAYAN Complete Scratch Rebuild
-- Migration 0002: Row Level Security (RLS), Role Helpers & Storage Policies

create or replace function public.is_admin(check_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = check_user_id
      and role in ('admin', 'super_admin')
  );
$$;

-- Enable RLS on all 26 tables
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.addresses enable row level security;
alter table public.collections enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.product_images enable row level security;
alter table public.product_models enable row level security;
alter table public.fragrance_notes enable row level security;
alter table public.inventory enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.shipments enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;
alter table public.audit_logs enable row level security;
alter table public.website_settings enable row level security;

-- Public catalog read policies
create policy "Public read active collections" on public.collections for select using (is_active = true or public.is_admin());
create policy "Admin manage collections" on public.collections for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active products" on public.products for select using (is_active = true or public.is_admin());
create policy "Admin manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active variants" on public.product_variants for select using (is_active = true or public.is_admin());
create policy "Admin manage variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read product images" on public.product_images for select using (true);
create policy "Admin manage product images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read active models" on public.product_models for select using (is_active = true or public.is_admin());
create policy "Admin manage models" on public.product_models for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read fragrance notes" on public.fragrance_notes for select using (true);
create policy "Admin manage fragrance notes" on public.fragrance_notes for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read stock availability" on public.inventory for select using (true);
create policy "Admin manage inventory" on public.inventory for all using (public.is_admin()) with check (public.is_admin());

create policy "Admin read inventory movements" on public.inventory_movements for select using (public.is_admin());
create policy "Admin insert inventory movements" on public.inventory_movements for insert with check (public.is_admin());

-- Profiles & Roles (strict cross-user isolation + no self privilege escalation)
create policy "Users read own profile or admin" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users read own roles or admin" on public.user_roles for select using (auth.uid() = user_id or public.is_admin());
create policy "Only super_admin assigns roles" on public.user_roles for all
  using (exists (select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role = 'super_admin'))
  with check (exists (select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role = 'super_admin'));

-- Addresses
create policy "Users manage own addresses" on public.addresses for all
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Carts & Wishlists
create policy "Users manage own cart" on public.carts for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own cart items" on public.cart_items for all
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

create policy "Users manage own wishlist" on public.wishlists for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own wishlist items" on public.wishlist_items for all
  using (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()))
  with check (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()));

-- Coupons (validated server-side via RPC/Edge Function; direct table restricted to admin)
create policy "Admin manage coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());

-- Orders (clients cannot directly insert/update prices or statuses; must use transactional RPC/Edge Function)
create policy "Users read own orders or admin" on public.orders for select using (auth.uid() = user_id or public.is_admin());
create policy "Users read own order items or admin" on public.order_items for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
create policy "Users read own order history or admin" on public.order_status_history for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
create policy "Users read own shipments or admin" on public.shipments for select using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);

-- Reviews
create policy "Public read approved reviews" on public.reviews for select using (is_approved = true or auth.uid() = user_id or public.is_admin());
create policy "Authenticated users create own review" on public.reviews for insert with check (auth.uid() = user_id);
create policy "Users update own review or admin" on public.reviews for update using (auth.uid() = user_id or public.is_admin());
create policy "Admin delete reviews" on public.reviews for delete using (public.is_admin());

-- Notifications
create policy "Users read own notifications" on public.notifications for select using (auth.uid() = user_id or public.is_admin());
create policy "Users mark own notifications read" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Newsletter & Contact (insert-only for public; read/manage admin only)
create policy "Public subscribe newsletter" on public.newsletter_subscribers for insert with check (true);
create policy "Admin read newsletter" on public.newsletter_subscribers for select using (public.is_admin());

create policy "Public submit contact message" on public.contact_messages for insert with check (true);
create policy "Admin manage contact messages" on public.contact_messages for all using (public.is_admin()) with check (public.is_admin());

-- Audit logs & settings
create policy "Admin read audit logs" on public.audit_logs for select using (public.is_admin());
create policy "Public read safe website settings" on public.website_settings for select using (true);
create policy "Admin manage website settings" on public.website_settings for all using (public.is_admin()) with check (public.is_admin());

-- Storage buckets & policies (product-media and product-models)
insert into storage.buckets (id, name, public)
values ('product-media', 'product-media', true), ('product-models', 'product-models', true)
on conflict (id) do nothing;

create policy "Public read product media" on storage.objects for select using (bucket_id in ('product-media', 'product-models'));
create policy "Admin upload product media" on storage.objects for insert with check (bucket_id in ('product-media', 'product-models') and public.is_admin());
create policy "Admin delete product media" on storage.objects for delete using (bucket_id in ('product-media', 'product-models') and public.is_admin());
