# AURAYAN 3.0 database maintenance

These SQL files are for use in the Supabase SQL Editor after confirming the
project reference in the AURAYAN 3.0 dashboard. They do not contain credentials.

## Current status

The hosted project identity, migration history, and schema have not been
verified. The local config identifies `aurayan-scratch-rebuild`, which is not a
confirmed hosted project reference. The CLI is installed, but project listing
waited for macOS Keychain access; migration commands previously targeted an
unavailable local database. Treat `02_reconcile_database.sql` as **provisional**.

The repository has four original migrations (`20261220000001` through
`20261220000004`) and one additional local review-security migration
(`20261220000005`). The original migrations define six enums and 26 tables.
`app_role` is defined as `customer`, `admin`, `super_admin`, and `operations`.
`order_state` is not part of the local schema. Do not replace `app_role` with
the two-value SQL pasted in chat, and do not create `order_state` without
verified evidence that AURAYAN 3.0 requires it.

## Exact execution order

1. Confirm the exact project reference in the Supabase dashboard.
2. Authenticate the CLI locally (`supabase login`) or configure
   `SUPABASE_ACCESS_TOKEN` in the shell without printing it. Do not paste tokens
   or database passwords into chat.
3. From the repository, run `SUPABASE_TELEMETRY_DISABLED=1 supabase projects list`
   and confirm the intended project is visible. Link only after confirming its
   identity: `supabase link --project-ref <confirmed-project-ref>`.
4. In the SQL Editor for that same project, run `01_verify_database.sql`, then
   `03_verify_security.sql`, then `04_verify_backend.sql`. Save the outputs.
   These files are read-only.
5. Compare the output with every local migration and classify each object as
   missing, compatible, incompatible, unexpected, or unverified.
6. **Do not execute `02_reconcile_database.sql` as a repair.** It intentionally
   raises an exception and changes nothing until a reviewed, project-specific,
   additive reconciliation script replaces the safety gate.
7. Only after a reviewed script exists, test it twice against a disposable
   database. Then run `supabase migration list` and
   `supabase db push --dry-run` against the confirmed linked project.
8. Obtain explicit authorization before changing hosted schema or migration
   history. Never reset production, drop types/tables, disable RLS, or mark
   unverified migrations as applied/reverted.

## Why the repair gate exists

The reported duplicate `app_role`, `order_state`, policy, and trigger errors
show that objects exist, but they do not prove that complete migrations ran or
that those objects match the AURAYAN 3.0 definitions. `CREATE TABLE IF NOT
EXISTS` alone would not repair mismatched columns or constraints. PostgreSQL
does not support `CREATE TYPE IF NOT EXISTS`; enum reconciliation requires
catalog inspection and may require enum additions to commit before use.
Policies and triggers must likewise be compared by definition before they are
preserved or replaced. The maintenance SQL therefore collects evidence and
blocks blind writes instead of suppressing duplicate-object errors.

## File guide

- `01_verify_database.sql`: server identity, enum labels, columns, constraints,
  indexes, triggers, policy definitions, functions, Storage, Realtime, and
  migration-history presence.
- `02_reconcile_database.sql`: provisional write-blocking safety gate. Replace
  only after remote inspection and review.
- `03_verify_security.sql`: RLS, policy expressions, grants, security-definer
  function details, Storage access, and review approval policies.
- `04_verify_backend.sql`: required relation presence, key schema details,
  functions/triggers, storage, realtime publication membership, and linked auth
  provider identities.

The SQL checks cannot prove Google OAuth dashboard settings, end-to-end
authentication, cross-user behavior, inventory concurrency, or frontend data
integration. Those require authenticated application tests against a confirmed
project after the schema is reviewed.
