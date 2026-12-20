-- AURAYAN 3.0 production database reconciliation diagnostics
--
-- SAFETY: This file is intentionally read-only. The hosted project identity,
-- migration history, and catalog definitions have not been verified. Run this
-- in the SQL Editor only after confirming the dashboard project is AURAYAN 3.0.
-- No CREATE/ALTER/DROP/INSERT/UPDATE/DELETE statements are included.
--
-- Repair prerequisites:
-- 1. Save the output of every query below and confirm the project ref in the
--    Supabase dashboard. current_database() alone does not identify a project.
-- 2. Compare actual definitions with supabase/migrations versions
--    20261220000001 through 20261220000005. Do not infer migration completion
--    from the presence of one or more objects.
-- 3. Classify each object as missing, compatible, incompatible, unexpected,
--    or unverified. Preserve existing rows and storage objects.
-- 4. Prepare a separate additive migration only for verified differences.
--    Do not run migration repair until every corresponding migration's schema
--    effects are independently confirmed and the operator authorizes history
--    changes.

-- 1. Server identity and version. Confirm the project reference separately in
--    the Supabase dashboard before interpreting any other output.
select current_database() as database_name,
       current_user as database_user,
       current_setting('server_version') as postgres_version,
       inet_server_addr() as server_address,
       inet_server_port() as server_port;

-- 2. Relevant and unexpected public enum types and their ordered labels.
select n.nspname as schema_name,
       t.typname as type_name,
       t.typtype as type_category,
       e.enumsortorder,
       e.enumlabel
from pg_type t
join pg_namespace n on n.oid = t.typnamespace
left join pg_enum e on e.enumtypid = t.oid
where n.nspname = 'public'
  and t.typtype = 'e'
order by t.typname, e.enumsortorder;

-- 3. Public tables and columns: types, nullability, defaults, generated state.
select c.table_schema,
       c.table_name,
       c.ordinal_position,
       c.column_name,
       c.data_type,
       c.udt_schema,
       c.udt_name,
       c.is_nullable,
       c.column_default,
       c.is_generated
from information_schema.columns c
where c.table_schema = 'public'
order by c.table_name, c.ordinal_position;

-- 4. Constraints, including primary, unique, foreign-key, and check definitions.
select ns.nspname as schema_name,
       tbl.relname as table_name,
       con.conname as constraint_name,
       con.contype as constraint_type,
       pg_get_constraintdef(con.oid, true) as definition,
       con.convalidated as is_validated
from pg_constraint con
join pg_class tbl on tbl.oid = con.conrelid
join pg_namespace ns on ns.oid = tbl.relnamespace
where ns.nspname = 'public'
order by tbl.relname, con.conname;

-- 5. Index definitions and validity. Compare definitions before adding anything.
select schemaname,
       tablename,
       indexname,
       indexdef,
       i.indisvalid,
       i.indisready
from pg_indexes p
join pg_class idx on idx.relname = p.indexname
join pg_namespace idx_ns on idx_ns.oid = idx.relnamespace and idx_ns.nspname = p.schemaname
join pg_index i on i.indexrelid = idx.oid
where schemaname = 'public'
order by tablename, indexname;

-- 6. Every non-internal trigger, including target, timing/events, function,
--    and enabled state. This covers trg_profiles_updated and auth provisioning.
select ns.nspname as schema_name,
       tbl.relname as table_name,
       trg.tgname as trigger_name,
       pg_get_triggerdef(trg.oid, true) as definition,
       fn_ns.nspname as function_schema,
       fn.proname as function_name,
       trg.tgenabled as enabled_state
from pg_trigger trg
join pg_class tbl on tbl.oid = trg.tgrelid
join pg_namespace ns on ns.oid = tbl.relnamespace
join pg_proc fn on fn.oid = trg.tgfoid
join pg_namespace fn_ns on fn_ns.oid = fn.pronamespace
where not trg.tgisinternal
  and (ns.nspname = 'public' or (ns.nspname = 'auth' and tbl.relname = 'users'))
order by ns.nspname, tbl.relname, trg.tgname;

-- 7. All policies in public and storage, with roles and exact expressions.
select schemaname,
       tablename,
       policyname,
       permissive,
       roles,
       cmd,
       qual as using_expression,
       with_check as check_expression
from pg_policies
where schemaname in ('public', 'storage')
order by schemaname, tablename, policyname;

-- 8. RLS enabled/forced state on application and storage tables.
select ns.nspname as schema_name,
       tbl.relname as table_name,
       tbl.relrowsecurity as rls_enabled,
       tbl.relforcerowsecurity as rls_forced
from pg_class tbl
join pg_namespace ns on ns.oid = tbl.relnamespace
where tbl.relkind in ('r', 'p')
  and ns.nspname in ('public', 'storage')
order by ns.nspname, tbl.relname;

-- 9. Function signatures, owner, SECURITY DEFINER, search_path config,
--    execute ACL, and full definitions for app functions/RPCs.
select ns.nspname as schema_name,
       fn.proname as function_name,
       pg_get_function_identity_arguments(fn.oid) as identity_arguments,
       pg_get_function_result(fn.oid) as result_type,
       owner.rolname as owner_name,
       fn.prosecdef as security_definer,
       fn.proconfig as function_settings,
       fn.proacl as execute_acl,
       pg_get_functiondef(fn.oid) as definition
from pg_proc fn
join pg_namespace ns on ns.oid = fn.pronamespace
join pg_roles owner on owner.oid = fn.proowner
where ns.nspname = 'public'
order by fn.proname, pg_get_function_identity_arguments(fn.oid);

-- 10. Storage buckets. This reports metadata only; it does not read or alter files.
select to_regclass('storage.buckets') as storage_buckets_relation;
select id, name, public, file_size_limit, allowed_mime_types, created_at, updated_at
from storage.buckets
order by id;

-- 11. Realtime publication membership for application tables.
select pub.pubname as publication_name,
       ns.nspname as schema_name,
       tbl.relname as table_name
from pg_publication_tables p
join pg_publication pub on pub.pubname = p.pubname
join pg_class tbl on tbl.relname = p.tablename
join pg_namespace ns on ns.oid = tbl.relnamespace and ns.nspname = p.schemaname
where p.schemaname in ('public', 'storage')
order by pub.pubname, p.schemaname, p.tablename;

-- 12. Migration history relation presence. If present, emit its versions as
--     NOTICE messages without assuming an undocumented column layout.
select to_regclass('supabase_migrations.schema_migrations') as migration_history_relation;
do $$
declare
  row_data record;
begin
  if to_regclass('supabase_migrations.schema_migrations') is null then
    raise notice 'supabase_migrations.schema_migrations is absent; use supabase migration list after confirming CLI target';
  elsif exists (
    select 1
    from information_schema.columns
    where table_schema = 'supabase_migrations'
      and table_name = 'schema_migrations'
      and column_name = 'version'
  ) then
    for row_data in execute
      'select version::text as version from supabase_migrations.schema_migrations order by version::text'
    loop
      raise notice 'remote migration version: %', row_data.version;
    end loop;
  else
    raise notice 'migration history exists but has no version column; inspect its definition manually';
  end if;
end $$;

-- 13. Named conflict focus: order_state/app_role enum labels and known policies
--     and triggers are included above. This result helps identify reported names.
select n.nspname as schema_name,
       t.typname as type_name,
       e.enumlabel,
       e.enumsortorder
from pg_type t
join pg_namespace n on n.oid = t.typnamespace
left join pg_enum e on e.enumtypid = t.oid
where n.nspname = 'public'
  and t.typname in ('app_role', 'order_state', 'fulfillment_status', 'payment_status', 'note_layer', 'inventory_movement_type', 'discount_type')
order by t.typname, e.enumsortorder;

-- Proposed repair procedure (not executable SQL): after reviewing the outputs,
-- write a separate additive migration for only confirmed differences. For an
-- existing review policy named "Customers create own unapproved review", compare
-- pg_policies.check_expression against migration 20261220000005 before deciding
-- whether to preserve it or replace it. Never drop/recreate policies, types,
-- triggers, or functions based only on a duplicate-object error. Keep all repair
-- operations transaction-scoped where PostgreSQL permits and preserve user/order
-- rows and storage objects. Register migration history only after the schema
-- effects are independently verified and migration-history repair is authorized.
