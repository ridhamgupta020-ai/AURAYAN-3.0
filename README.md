# AURAYAN 2.0 — Cinematic Image-Based Haute Parfumerie

Production-grade luxury fragrance e-commerce storefront engineered **without runtime 3D models**. All Three.js, React Three Fiber, Drei, WebGL, WebGPU, GLB, and GLTF dependencies and components have been completely removed.

## Architecture (Strict No-3D Policy)

- **Hero & Parallax**: High-resolution campaign photography paired with mouse-driven CSS `transform3d` parallax, GSAP entrance choreography, and a lightweight **Canvas 2D** ambient gold dust layer (`FragranceParticlesCanvas`).
- **Scroll-Driven Bottle Opening**: `ScrollBottleDissection` slices each verified studio photograph cleanly along its measured `capSplitPercent` seam using CSS `clip-path`, lifts the cap layer smoothly upward via a scrubbed GSAP `ScrollTrigger` timeline (fully reversible forward and backward), reveals the macro brushed-gold atomizer photograph (`macro_atomizer_gold`), and emits mist particles.
- **Horizontal Fragrance Showcase**: `HorizontalShowcase` pins a vertical-scroll timeline on desktop (`>=1024px`) to cycle all six fragrances (`NOIR`, `OUD ROYALE`, `AMBER ELIXIR`, `EMERALD`, `ROSE IMPÉRIALE`, `MIDNIGHT`) with alternating entrance directions, full-bleed environment backdrops, and adaptive palette accents. Mobile falls back cleanly to a vertical editorial stack.
- **Image Atelier (`/atelier/:slug`)**: Replaces the retired 3D viewer with a manual cap-opening scrubber, studio photo viewer, macro atomizer close-up, environment backdrop view, and interactive click/hover zoom.
- **Backend Blueprint**: Complete Supabase PostgreSQL schema (26 tables), RLS policies, RPCs (`create_cod_order`, `transition_order_status`), and Edge Functions remain intact under `/supabase/`. Storefront runs in transparent local preview mode (`localStorage`) until `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are supplied.
- **Cash on Delivery**: Strictly separates `paymentStatus` (`unpaid` / `pending_collection` / `collected` / `refunded`) from `fulfillmentStatus` (`pending` → `delivered`).

## Supplied Assets vs. Missing Commercial Shoot Files

**Included (12 generated studio & environment JPEG assets in `/src/assets/images/`):**
- Campaign hero (`hero_aurayan_obsidian`)
- All 6 studio bottle photographs (`NOIR`, `OUD ROYALE`, `AMBER ELIXIR`, `EMERALD`, `ROSE IMPÉRIALE`, `MIDNIGHT`)
- Macro brushed-gold atomizer (`macro_atomizer_gold`)
- 4 fragrance environment backdrops (`env_noir_marble`, `env_oud_amber`, `env_emerald_botanical`, `env_rose_burgundy`)

**Not yet supplied (required before commercial multi-angle launch):**
- Independent transparent-background PNG/WebP cutouts for complete bottle, bare bottle body (without cap), and detached cap per fragrance
- Genuine multi-frame turntable photography sequences (front, 3/4, side, rear frames) for true scroll-synchronized 360° Canvas 2D playback
- Standalone packaging box photography and isolated raw ingredient macro cutouts

Because multi-frame turntable photography is not supplied, **no synthetic 360° rotation is claimed** anywhere in the UI.

## Scripts & Verification

```bash
npm install
npm run lint      # TypeScript check (tsc --noEmit)
npm run build     # Vite production build
npx tsx --test src/utils/commerce.test.ts src/utils/orderLifecycle.test.ts src/utils/fragranceMatcher.test.ts
```

See `/docs/SUPABASE_AND_OAUTH_SETUP.md` for live Supabase provisioning, Storage buckets, Google OAuth, and Edge Function deployment.
