-- Read-only security verification for AURAYAN 3.0.

-- RLS coverage and FORCE status for public/storage tables.
select n.nspname as schema_name,
       c.relname as table_name,
       c.relrowsecurity as rls_enabled,
       c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where c.relkind in ('r', 'p')
  and n.nspname in ('public', 'storage')
order by n.nspname, c.relname;

-- Exact policy definitions. Review permissive policies together because
-- PostgreSQL ORs permissive policies for the same command.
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

-- Role enum values (canonical local definition has four values).
select e.enumsortorder, e.enumlabel
from pg_type t
join pg_namespace n on n.oid = t.typnamespace
join pg_enum e on e.enumtypid = t.oid
where n.nspname = 'public' and t.typname = 'app_role'
order by e.enumsortorder;

-- Security-definer functions, owners, settings and effective execute grants.
select n.nspname as schema_name,
       p.proname as function_name,
       pg_get_function_identity_arguments(p.oid) as arguments,
       owner.rolname as owner_name,
       p.prosecdef as security_definer,
       p.proconfig as function_settings,
       p.proacl as explicit_acl,
       has_function_privilege('anon', p.oid, 'EXECUTE') as anon_can_execute,
       has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_can_execute,
       pg_get_functiondef(p.oid) as definition
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
join pg_roles owner on owner.oid = p.proowner
where n.nspname = 'public'
  and (p.prosecdef or p.proname in ('create_cod_order', 'transition_order_status', 'is_admin', 'handle_new_user'))
order by p.proname, pg_get_function_identity_arguments(p.oid);

-- Table-level grants that can bypass assumptions in policy review.
select table_schema, table_name, grantee, privilege_type, is_grantable
from information_schema.role_table_grants
where table_schema in ('public', 'storage')
  and grantee in ('anon', 'authenticated', 'PUBLIC')
order by table_schema, table_name, grantee, privilege_type;

-- Storage-specific policies and bucket visibility.
select policyname, roles, cmd, qual as using_expression, with_check as check_expression
from pg_policies
where schemaname = 'storage' and tablename = 'objects'
order by policyname;

select id, name, public, file_size_limit, allowed_mime_types
from storage.buckets
order by id;

-- Focused review-policy output. Customers must not be able to set
-- is_approved=true; admins may moderate through a separately verified policy.
select policyname, cmd, roles, qual as using_expression, with_check as check_expression
from pg_policies
where schemaname = 'public' and tablename = 'reviews'
order by policyname;
