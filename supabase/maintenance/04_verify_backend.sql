-- Read-only application-backend inventory and integrity checks.

-- Required application relations, with presence only (no customer data read).
with expected(table_name) as (
  values
    ('profiles'), ('user_roles'), ('addresses'), ('collections'), ('products'),
    ('product_variants'), ('product_images'), ('product_models'),
    ('fragrance_notes'), ('inventory'), ('inventory_movements'), ('carts'),
    ('cart_items'), ('wishlists'), ('wishlist_items'), ('coupons'), ('orders'),
    ('order_items'), ('order_status_history'), ('shipments'), ('reviews'),
    ('notifications'), ('newsletter_subscribers'), ('contact_messages'),
    ('audit_logs'), ('website_settings')
)
select e.table_name,
       to_regclass(format('%I.%I', 'public', e.table_name)) is not null as exists
from expected e
order by e.table_name;

-- Key order, inventory and identity columns; compare types/defaults/nullability.
select table_name, column_name, data_type, udt_schema, udt_name,
       is_nullable, column_default
from information_schema.columns
where table_schema = 'public'
  and (table_name, column_name) in (
    ('orders', 'user_id'), ('orders', 'idempotency_key'),
    ('orders', 'payment_status'), ('orders', 'fulfillment_status'),
    ('orders', 'total_cents'), ('order_items', 'unit_price_cents'),
    ('inventory', 'quantity_on_hand'), ('inventory', 'quantity_reserved'),
    ('profiles', 'id'), ('user_roles', 'role')
  )
order by table_name, column_name;

-- Constraints and indexes for transactional ordering and private user data.
select n.nspname as schema_name, t.relname as table_name,
       con.conname, con.contype, con.convalidated,
       pg_get_constraintdef(con.oid, true) as definition
from pg_constraint con
join pg_class t on t.oid = con.conrelid
join pg_namespace n on n.oid = t.relnamespace
where n.nspname = 'public'
  and t.relname in ('orders', 'order_items', 'inventory', 'profiles', 'user_roles')
order by t.relname, con.conname;

select schemaname, tablename, indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename in ('orders', 'order_items', 'inventory', 'profiles', 'user_roles')
order by tablename, indexname;

-- Triggers/functions used for profiles, timestamps, transactional checkout,
-- order transitions, notifications and audit.
select n.nspname as schema_name, t.relname as table_name,
       trg.tgname, pg_get_triggerdef(trg.oid, true) as trigger_definition,
       p.proname as function_name, trg.tgenabled
from pg_trigger trg
join pg_class t on t.oid = trg.tgrelid
join pg_namespace n on n.oid = t.relnamespace
join pg_proc p on p.oid = trg.tgfoid
where not trg.tgisinternal
  and (n.nspname = 'public' or (n.nspname = 'auth' and t.relname = 'users'))
order by n.nspname, t.relname, trg.tgname;

select n.nspname, p.proname, pg_get_function_identity_arguments(p.oid) as arguments,
       pg_get_function_result(p.oid) as result_type
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('handle_new_user', 'touch_updated_at', 'create_cod_order',
                    'transition_order_status', 'is_valid_order_transition', 'is_admin')
order by p.proname, arguments;

-- Storage bucket and Realtime publication membership, without reading files.
select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets
order by id;

select pub.pubname, p.schemaname, p.tablename
from pg_publication_tables p
join pg_publication pub on pub.pubname = p.pubname
where p.schemaname = 'public'
order by pub.pubname, p.tablename;

-- Auth providers present in existing identity records (does not prove provider
-- configuration or OAuth redirect settings; verify those in Dashboard).
select provider, count(*) as linked_identity_count
from auth.identities
group by provider
order by provider;

-- Migration history presence only. Run `supabase migration list` after target
-- project and CLI authentication have been verified for authoritative versions.
select to_regclass('supabase_migrations.schema_migrations') as history_relation;
