-- AURAYAN Complete Scratch Rebuild
-- Migration 0004: Demonstration Product Seed Data (Clearly marked is_demo_asset = true)

insert into public.collections (slug, name, tagline, description, accent_hex, environment_theme, sort_order) values
  ('nocturne-atelier', 'Nocturne Atelier', 'Shadow, resin, and quiet power.', 'Architectural extraits composed for twilight rooms, dark wool, and candlelit stone.', '#D4AF37', 'obsidian', 1),
  ('imperial-resins', 'Imperial Resins', 'Aged woods and molten amber.', 'Rare woods, labdanum, and smoked balsams aged in dark glass vessels.', '#D4AF37', 'amber', 2),
  ('botanical-vault', 'Botanical Vault', 'Deep flora and emerald spice.', 'Cold-pressed stems, green cypress, and crimson rose absolutes.', '#12382C', 'emerald', 3)
on conflict (slug) do nothing;

insert into public.coupons (code, description, discount_type, discount_value, min_subtotal_cents, max_uses) values
  ('AURAYAN10', '10% courtesy on orders above $150 (Demo)', 'percentage', 10, 15000, 1000),
  ('ATELIER25', '$25 privilege on orders above $250 (Demo)', 'fixed', 2500, 25000, 500)
on conflict (code) do nothing;

insert into public.website_settings (key, value, description) values
  ('store_identity', '{"name":"AURAYAN","tagline":"Haute Parfumerie","currency":"USD","demo_notice":true}'::jsonb, 'Primary storefront metadata'),
  ('shipping_policy', '{"cod_enabled":true,"free_shipping_threshold_cents":18000,"flat_rate_cents":1500}'::jsonb, 'Cash on Delivery shipping settings')
on conflict (key) do nothing;
