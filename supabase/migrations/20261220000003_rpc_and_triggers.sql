-- AURAYAN Complete Scratch Rebuild
-- Migration 0003: Transactional RPCs, Inventory Locking, Order Lifecycle & Triggers

-- Auto-create profile, default customer role, cart, and wishlist on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));

  insert into public.user_roles (user_id, role)
  values (new.id, 'customer');

  insert into public.carts (user_id) values (new.id);
  insert into public.wishlists (user_id) values (new.id);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Updated_at helper trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated before update on public.profiles for each row execute procedure public.touch_updated_at();
create trigger trg_products_updated before update on public.products for each row execute procedure public.touch_updated_at();
create trigger trg_orders_updated before update on public.orders for each row execute procedure public.touch_updated_at();

-- Order lifecycle validator (Pending -> Confirmed -> Processing -> Packed -> Shipped -> Out for Delivery -> Delivered)
create or replace function public.is_valid_order_transition(
  p_from public.fulfillment_status,
  p_to public.fulfillment_status
) returns boolean
language plpgsql immutable as $$
begin
  return case p_from
    when 'pending' then p_to in ('confirmed', 'cancelled')
    when 'confirmed' then p_to in ('processing', 'cancelled')
    when 'processing' then p_to in ('packed', 'cancelled')
    when 'packed' then p_to in ('shipped', 'cancelled')
    when 'shipped' then p_to in ('out_for_delivery')
    when 'out_for_delivery' then p_to in ('delivered')
    when 'delivered' then p_to in ('return_requested')
    when 'return_requested' then p_to in ('returned')
    else false
  end;
end;
$$;

-- Server-authoritative transactional Cash on Delivery order creation with row-level inventory locks & idempotency
create or replace function public.create_cod_order(
  p_user_id uuid,
  p_idempotency_key text,
  p_items jsonb,
  p_shipping_snapshot jsonb,
  p_coupon_code text default null,
  p_customer_note text default null
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing public.orders%rowtype;
  v_item jsonb;
  v_variant public.product_variants%rowtype;
  v_product public.products%rowtype;
  v_inv public.inventory%rowtype;
  v_qty integer;
  v_subtotal integer := 0;
  v_discount integer := 0;
  v_shipping integer := 0;
  v_total integer := 0;
  v_coupon public.coupons%rowtype;
  v_order_id uuid;
  v_order_number text;
  v_free_shipping_threshold integer := 18000;
begin
  if p_user_id is null then
    raise exception 'Authentication required';
  end if;

  if p_idempotency_key is null or length(trim(p_idempotency_key)) < 8 then
    raise exception 'Valid idempotency key required';
  end if;

  -- Idempotency check
  select * into v_existing from public.orders where idempotency_key = p_idempotency_key;
  if found then
    return jsonb_build_object(
      'order_id', v_existing.id,
      'order_number', v_existing.order_number,
      'total_cents', v_existing.total_cents,
      'fulfillment_status', v_existing.fulfillment_status,
      'payment_status', v_existing.payment_status,
      'idempotent_replay', true
    );
  end if;

  if jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  -- Compute server-side subtotal and lock inventory rows
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 or v_qty > 20 then
      raise exception 'Invalid item quantity';
    end if;

    select * into v_variant from public.product_variants where id = (v_item->>'variant_id')::uuid and is_active = true;
    if not found then
      raise exception 'Product variant unavailable';
    end if;

    select * into v_inv from public.inventory where variant_id = v_variant.id for update;
    if not found or (v_inv.quantity_on_hand - v_inv.quantity_reserved) < v_qty then
      raise exception 'Insufficient stock for SKU %', v_variant.sku;
    end if;

    v_subtotal := v_subtotal + (v_variant.price_cents * v_qty);
  end loop;

  -- Validate optional coupon strictly on server
  if p_coupon_code is not null and length(trim(p_coupon_code)) > 0 then
    select * into v_coupon
    from public.coupons
    where upper(code) = upper(trim(p_coupon_code))
      and is_active = true
      and starts_at <= now()
      and (expires_at is null or expires_at >= now())
      and (max_uses is null or used_count < max_uses)
    for update;

    if not found then
      raise exception 'Coupon code is invalid or expired';
    end if;
    if v_subtotal < v_coupon.min_subtotal_cents then
      raise exception 'Minimum order value not met for coupon';
    end if;

    if v_coupon.discount_type = 'percentage' then
      v_discount := floor(v_subtotal * v_coupon.discount_value / 100.0);
    else
      v_discount := least(v_coupon.discount_value, v_subtotal);
    end if;
  end if;

  if (v_subtotal - v_discount) < v_free_shipping_threshold then
    v_shipping := 1500;
  else
    v_shipping := 0;
  end if;

  v_total := greatest(0, v_subtotal - v_discount + v_shipping);
  v_order_number := 'AUR-' || to_char(now(), 'YYYY') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (
    order_number, user_id, idempotency_key, payment_method, payment_status,
    fulfillment_status, subtotal_cents, discount_cents, shipping_cents, total_cents,
    coupon_code, shipping_snapshot, customer_note
  ) values (
    v_order_number, p_user_id, p_idempotency_key, 'cash_on_delivery', 'unpaid',
    'pending', v_subtotal, v_discount, v_shipping, v_total,
    case when v_coupon.code is not null then v_coupon.code else null end,
    p_shipping_snapshot, p_customer_note
  ) returning id into v_order_id;

  -- Insert items and decrement available stock atomically
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    select * into v_variant from public.product_variants where id = (v_item->>'variant_id')::uuid;
    select * into v_product from public.products where id = v_variant.product_id;

    insert into public.order_items (
      order_id, product_id, variant_id, product_name_snapshot, variant_label_snapshot,
      sku_snapshot, unit_price_cents, quantity, line_total_cents
    ) values (
      v_order_id, v_product.id, v_variant.id, v_product.name, v_variant.label,
      v_variant.sku, v_variant.price_cents, v_qty, v_variant.price_cents * v_qty
    );

    update public.inventory
    set quantity_on_hand = quantity_on_hand - v_qty, updated_at = now()
    where variant_id = v_variant.id;

    insert into public.inventory_movements (variant_id, movement_type, quantity_delta, reference_order_id, reason, actor_id)
    values (v_variant.id, 'sale', -v_qty, v_order_id, 'Cash on Delivery order placed', p_user_id);
  end loop;

  if v_coupon.id is not null then
    update public.coupons set used_count = used_count + 1 where id = v_coupon.id;
  end if;

  insert into public.order_status_history (order_id, from_status, to_status, note, changed_by)
  values (v_order_id, null, 'pending', 'Order placed with Cash on Delivery (payment pending collection).', p_user_id);

  insert into public.notifications (user_id, title, message, category, order_id)
  values (p_user_id, 'Order Received', 'Your order ' || v_order_number || ' is awaiting confirmation. Payment due on delivery.', 'order', v_order_id);

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (p_user_id, 'order.created', 'orders', v_order_id::text, jsonb_build_object('order_number', v_order_number, 'total_cents', v_total));

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'total_cents', v_total,
    'fulfillment_status', 'pending',
    'payment_status', 'unpaid',
    'idempotent_replay', false
  );
end;
$$;

-- Admin order status transition (never automatically marks COD as paid)
create or replace function public.transition_order_status(
  p_order_id uuid,
  p_next_status public.fulfillment_status,
  p_note text default '',
  p_actor_id uuid default auth.uid()
) returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_updated public.orders%rowtype;
begin
  if not public.is_admin(p_actor_id) then
    raise exception 'Administrator authorization required';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found';
  end if;

  if not public.is_valid_order_transition(v_order.fulfillment_status, p_next_status) then
    raise exception 'Invalid status transition from % to %', v_order.fulfillment_status, p_next_status;
  end if;

  update public.orders
  set fulfillment_status = p_next_status, updated_at = now()
  where id = p_order_id
  returning * into v_updated;

  insert into public.order_status_history (order_id, from_status, to_status, note, changed_by)
  values (p_order_id, v_order.fulfillment_status, p_next_status, coalesce(p_note, ''), p_actor_id);

  insert into public.notifications (user_id, title, message, category, order_id)
  values (v_order.user_id, 'Order Status Updated', 'Order ' || v_order.order_number || ' moved to ' || replace(p_next_status::text, '_', ' ') || '.', 'order', p_order_id);

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (p_actor_id, 'order.status_changed', 'orders', p_order_id::text, jsonb_build_object('from', v_order.fulfillment_status, 'to', p_next_status));

  return v_updated;
end;
$$;
