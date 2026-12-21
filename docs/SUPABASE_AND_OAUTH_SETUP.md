# AURAYAN — Supabase and Google OAuth setup

## App environment

Copy `.env.example` to `.env.local` and fill in the Supabase project URL and
publishable key from the intended project. The browser client also accepts the
legacy `VITE_SUPABASE_ANON_KEY` variable. Never place a service-role key or
Google client secret in a `VITE_*` variable.

```env
VITE_APP_NAME=AURAYAN
VITE_APP_URL=https://YOUR_VERIFIED_PRODUCTION_DOMAIN
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

OAuth redirects use `window.location.origin` in the browser, so local sign-in
uses the running Vite origin and production sign-in uses the active deployed
origin. `VITE_APP_URL` is only a non-browser fallback. Production builds reject
localhost as that fallback.

The dev script serves on port **3000**. The local Supabase config allows both
ports 3000 and 5173 to support older local setups. After changing environment
variables, restart Vite.

## Supabase Auth settings

In the **confirmed AURAYAN 3.0 Supabase project**:

1. Open **Authentication → URL Configuration**.
2. Set **Site URL** to the exact production origin, for example
   `https://YOUR_VERIFIED_PRODUCTION_DOMAIN`.
3. Add redirect URLs for local and deployed application origins:
   - `http://localhost:3000/**`
   - `http://localhost:5173/**`
   - `https://YOUR_VERIFIED_PRODUCTION_DOMAIN/**`
   - Any separately used Vercel preview origins, restricted to the team's
     actual preview domain pattern.
4. Open **Authentication → Providers → Google**, enable Google, and enter the
   Google OAuth **Client ID** and **Client Secret** in the dashboard only.
5. In Google Cloud Console, add the verified production origin and local dev
   origins as authorized JavaScript origins if the provider configuration
   requires them. Add this exact **Authorized redirect URI**:
   `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`.
6. In Vercel Project Settings → Environment Variables, set
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and optionally
   `VITE_APP_URL` for the production deployment. Redeploy after updates.

Do not substitute the local `supabase/config.toml` project name for the hosted
project reference. The production domain and project reference must be copied
from the intended dashboards; this repository does not declare a verified
production domain.

## Callback behavior

The client explicitly uses Supabase PKCE flow with automatic URL detection
disabled. `/auth/callback` exchanges the authorization code once, persists the
session using the Supabase client, and routes only to `/account` or
`/reset-password`. Expired/invalid states require a fresh login; state
validation is not bypassed. Recovery emails also return through this callback.

Vercel's SPA rewrite sends direct app routes such as `/auth/callback` to
`index.html`; Vercel serves generated static assets before the fallback rewrite.
Do not configure a production redirect to localhost.

## Database notes

The existing migrations create profiles and a default customer role from the
`auth.users` trigger, and create the user's cart and wishlist. They have not
been confirmed against the current hosted project's migration history. Verify
the project identity and database before applying migrations. Google provider
settings, email confirmation, redirect allowlists, and dashboard configuration
are not managed by the frontend build.
