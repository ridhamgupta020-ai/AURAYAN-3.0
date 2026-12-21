BEGIN;

-- ==========================================
-- AURAYAN 3.0
-- Migration 0002: RLS Policy Fix
-- ==========================================

-- 1. Admin helper

CREATE OR REPLACE FUNCTION public.is_admin(
    check_user_id uuid DEFAULT auth.uid()
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = check_user_id
          AND role IN ('admin', 'super_admin')
    );
$$;

-- 2. Super admin helper
-- Prevent recursive user_roles policies

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = auth.uid()
          AND role = 'super_admin'
    );
$$;

-- ==========================================
-- 3. Enable Row Level Security
-- ==========================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fragrance_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 4. Collections
-- ==========================================

DROP POLICY IF EXISTS
"Public read active collections"
ON public.collections;

CREATE POLICY "Public read active collections"
ON public.collections
FOR SELECT
USING (
    is_active = true OR public.is_admin()
);

DROP POLICY IF EXISTS
"Admin manage collections"
ON public.collections;

CREATE POLICY "Admin manage collections"
ON public.collections
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ==========================================
-- 5. Products
-- ==========================================

DROP POLICY IF EXISTS
"Public read active products"
ON public.products;

CREATE POLICY "Public read active products"
ON public.products
FOR SELECT
USING (
    is_active = true OR public.is_admin()
);

DROP POLICY IF EXISTS
"Admin manage products"
ON public.products;

CREATE POLICY "Admin manage products"
ON public.products
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ==========================================
-- 6. Product variants
-- ==========================================

DROP POLICY IF EXISTS
"Public read active variants"
ON public.product_variants;

CREATE POLICY "Public read active variants"
ON public.product_variants
FOR SELECT
USING (
    is_active = true OR public.is_admin()
);

DROP POLICY IF EXISTS
"Admin manage variants"
ON public.product_variants;

CREATE POLICY "Admin manage variants"
ON public.product_variants
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ==========================================
-- 7. Product images
-- ==========================================

DROP POLICY IF EXISTS
"Public read product images"
ON public.product_images;

CREATE POLICY "Public read product images"
ON public.product_images
FOR SELECT
USING (true);

DROP POLICY IF EXISTS
"Admin manage product images"
ON public.product_images;

CREATE POLICY "Admin manage product images"
ON public.product_images
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ==========================================
-- 8. Fragrance notes
-- ==========================================

DROP POLICY IF EXISTS
"Public read fragrance notes"
ON public.fragrance_notes;

CREATE POLICY "Public read fragrance notes"
ON public.fragrance_notes
FOR SELECT
USING (true);

DROP POLICY IF EXISTS
"Admin manage fragrance notes"
ON public.fragrance_notes;

CREATE POLICY "Admin manage fragrance notes"
ON public.fragrance_notes
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ==========================================
-- 9. Inventory
-- ==========================================

DROP POLICY IF EXISTS
"Public read stock availability"
ON public.inventory;

CREATE POLICY "Public read stock availability"
ON public.inventory
FOR SELECT
USING (true);

DROP POLICY IF EXISTS
"Admin manage inventory"
ON public.inventory;

CREATE POLICY "Admin manage inventory"
ON public.inventory
FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ==========================================
-- 10. Inventory movements
-- ==========================================

DROP POLICY IF EXISTS
"Admin read inventory movements"
ON public.inventory_movements;

CREATE POLICY "Admin read inventory movements"
ON public.inventory_movements
FOR SELECT
USING (public.is_admin());

DROP POLICY IF EXISTS
"Admin insert inventory movements"
ON public.inventory_movements;

CREATE POLICY "Admin insert inventory movements"
ON public.inventory_movements
FOR INSERT
WITH CHECK (public.is_admin());

-- ==========================================
-- 11. User profiles
-- ==========================================

DROP POLICY IF EXISTS
"Users read own profile or admin"
ON public.profiles;

CREATE POLICY "Users read own profile or admin"
ON public.profiles
FOR SELECT
USING (
    auth.uid() = id OR public.is_admin()
);

DROP POLICY IF EXISTS
"Users update own profile"
ON public.profiles;

CREATE POLICY "Users update own profile"
ON public.profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ==========================================
-- 12. User roles
-- ==========================================

DROP POLICY IF EXISTS
"Users read own roles or admin"
ON public.user_roles;

CREATE POLICY "Users read own roles or admin"
ON public.user_roles
FOR SELECT
USING (
    auth.uid() = user_id
    OR public.is_admin()
);

DROP POLICY IF EXISTS
"Only super_admin assigns roles"
ON public.user_roles;

CREATE POLICY "Only super_admin assigns roles"
ON public.user_roles
FOR ALL
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

-- ==========================================
-- 13. Existing 3D model table protection
-- No new 3D infrastructure
-- ==========================================

DO $$
BEGIN
    IF to_regclass('public.product_models') IS NOT NULL THEN

        ALTER TABLE public.product_models
        ENABLE ROW LEVEL SECURITY;

        DROP POLICY IF EXISTS
        "Public read active models"
        ON public.product_models;

        DROP POLICY IF EXISTS
        "Admin manage models"
        ON public.product_models;

        CREATE POLICY "Admin manage models"
        ON public.product_models
        FOR ALL
        USING (public.is_admin())
        WITH CHECK (public.is_admin());

    END IF;
END;
$$;

COMMIT;

-- ==========================================
-- 14. Verify policies
-- ==========================================

SELECT
    schemaname,
    tablename,
    policyname,
    cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
