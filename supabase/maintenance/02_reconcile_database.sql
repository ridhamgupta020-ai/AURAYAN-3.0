-- PROVISIONAL SAFETY GATE — AURAYAN 3.0 database reconciliation
--
-- This file intentionally makes no schema changes. The hosted project's exact
-- reference and schema have not been verified, and reported duplicate objects
-- may belong to a different AURAYAN project. Run 01_verify_database.sql and
-- review all catalog output before replacing this gate with reviewed DDL.
--
-- Canonical app_role values in migration 20261220000001 are:
-- customer, admin, super_admin, operations.
-- The two-value SQL pasted into chat is incomplete and must not be used to
-- create or replace that type. `order_state` is not part of the local schema;
-- treat an existing type with that name as unexpected until project identity
-- and dependencies are verified.
--
-- Required preconditions before any future DDL:
-- 1. Confirm project ref and AURAYAN 3.0 ownership in the dashboard.
-- 2. Capture 01_verify_database.sql and 03_verify_security.sql output.
-- 3. Compare the exact enum labels, table/column definitions, constraints,
--    indexes, policies, triggers, functions and migration history with the
--    checked-in migrations. Preserve all user/order/storage data.
-- 4. Prepare an additive, object-specific migration. Preserve compatible
--    policies and triggers; replace only definitions proven incompatible.
-- 5. Review and authorize migration history repair separately. Never infer
--    applied status from object existence alone.
--
-- The deliberate exception below prevents this provisional file from being
-- mistaken for a production-ready repair script.
do $$
begin
  raise exception using
    errcode = '55000',
    message = 'Provisional reconciliation blocked: verify the target project and schema, then replace this safety gate with reviewed, additive DDL.';
end
$$;
