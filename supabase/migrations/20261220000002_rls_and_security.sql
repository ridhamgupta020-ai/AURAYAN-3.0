-- =====================================================
-- AURAYAN 3.0
-- Migration 0002: RLS, Role Helpers & Storage Policies
-- Repeatable, non-destructive policy reconciliation
-- =====================================================

BEGIN;

-- =====================================================
-- 01. ROLE HELPERS
-- =====================================================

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
          AND check_user_id = auth.uid()
          AND role IN ('admin', 'super_admin')
    );
$$;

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

REVOKE EXECUTE ON FUNCTION public.is_admin(uuid)
FROM PUBLIC;

REVOKE EXECUTE ON FUNCTION public.is_super_admin()
FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.is_admin(uuid)
TO anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.is_super_admin()
TO authenticated, service_role;

-- =====================================================
-- 02. ENABLE ROW LEVEL SECURITY
-- =====================================================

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

-- =====================================================
-- 03. COLLECTIONS
-- =====================================================

DROP POLICY IF EXISTS "Public read active collections"
ON public.collections;

CREATE POLICY "Public read active collections"
ON public.collections
FOR SELECT
USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage collections"
ON public.collections;

CREATE POLICY "Admin manage collections"
ON public.collections
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 04. PRODUCTS
-- =====================================================

DROP POLICY IF EXISTS "Public read active products"
ON public.products;

CREATE POLICY "Public read active products"
ON public.products
FOR SELECT
USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage products"
ON public.products;

CREATE POLICY "Admin manage products"
ON public.products
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 05. PRODUCT VARIANTS
-- =====================================================

DROP POLICY IF EXISTS "Public read active variants"
ON public.product_variants;

CREATE POLICY "Public read active variants"
ON public.product_variants
FOR SELECT
USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin manage variants"
ON public.product_variants;

CREATE POLICY "Admin manage variants"
ON public.product_variants
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 06. PRODUCT IMAGES
-- =====================================================

DROP POLICY IF EXISTS "Public read product images"
ON public.product_images;

CREATE POLICY "Public read product images"
ON public.product_images
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admin manage product images"
ON public.product_images;

CREATE POLICY "Admin manage product images"
ON public.product_images
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 07. LEGACY MODEL TABLE
-- No new 3D model infrastructure
-- =====================================================

DO $$
BEGIN
    IF to_regclass('public.product_models') IS NOT NULL THEN

        ALTER TABLE public.product_models
        ENABLE ROW LEVEL SECURITY;

        DROP POLICY IF EXISTS "Public read active models"
        ON public.product_models;

        DROP POLICY IF EXISTS "Admin manage models"
        ON public.product_models;

        CREATE POLICY "Admin manage models"
        ON public.product_models
        FOR ALL TO authenticated
        USING (public.is_admin())
        WITH CHECK (public.is_admin());

    END IF;
END;
$$;

-- =====================================================
-- 08. FRAGRANCE NOTES
-- =====================================================

DROP POLICY IF EXISTS "Public read fragrance notes"
ON public.fragrance_notes;

CREATE POLICY "Public read fragrance notes"
ON public.fragrance_notes
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admin manage fragrance notes"
ON public.fragrance_notes;

CREATE POLICY "Admin manage fragrance notes"
ON public.fragrance_notes
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 09. INVENTORY
-- =====================================================

DROP POLICY IF EXISTS "Public read stock availability"
ON public.inventory;

CREATE POLICY "Public read stock availability"
ON public.inventory
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admin manage inventory"
ON public.inventory;

CREATE POLICY "Admin manage inventory"
ON public.inventory
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Inventory movements

DROP POLICY IF EXISTS "Admin read inventory movements"
ON public.inventory_movements;

CREATE POLICY "Admin read inventory movements"
ON public.inventory_movements
FOR SELECT TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admin insert inventory movements"
ON public.inventory_movements;

CREATE POLICY "Admin insert inventory movements"
ON public.inventory_movements
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

-- =====================================================
-- 10. USER PROFILES
-- =====================================================

DROP POLICY IF EXISTS "Users read own profile or admin"
ON public.profiles;

CREATE POLICY "Users read own profile or admin"
ON public.profiles
FOR SELECT TO authenticated
USING (
    auth.uid() = id OR public.is_admin()
);

DROP POLICY IF EXISTS "Users update own profile"
ON public.profiles;

CREATE POLICY "Users update own profile"
ON public.profiles
FOR UPDATE TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- =====================================================
-- 11. USER ROLES
-- =====================================================

DROP POLICY IF EXISTS "Users read own roles or admin"
ON public.user_roles;

CREATE POLICY "Users read own roles or admin"
ON public.user_roles
FOR SELECT TO authenticated
USING (
    auth.uid() = user_id OR public.is_admin()
);

DROP POLICY IF EXISTS "Only super_admin assigns roles"
ON public.user_roles;

CREATE POLICY "Only super_admin assigns roles"
ON public.user_roles
FOR ALL TO authenticated
USING (public.is_super_admin())
WITH CHECK (public.is_super_admin());

-- =====================================================
-- 12. ADDRESSES
-- =====================================================

DROP POLICY IF EXISTS "Users manage own addresses"
ON public.addresses;

CREATE POLICY "Users manage own addresses"
ON public.addresses
FOR ALL TO authenticated
USING (
    auth.uid() = user_id OR public.is_admin()
)
WITH CHECK (
    auth.uid() = user_id OR public.is_admin()
);

-- =====================================================
-- 13. SHOPPING CART
-- =====================================================

DROP POLICY IF EXISTS "Users manage own cart"
ON public.carts;

CREATE POLICY "Users manage own cart"
ON public.carts
FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own cart items"
ON public.cart_items;

CREATE POLICY "Users manage own cart items"
ON public.cart_items
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.carts c
        WHERE c.id = cart_items.cart_id
          AND c.user_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.carts c
        WHERE c.id = cart_items.cart_id
          AND c.user_id = auth.uid()
    )
);

-- =====================================================
-- 14. WISHLISTS
-- =====================================================

DROP POLICY IF EXISTS "Users manage own wishlist"
ON public.wishlists;

CREATE POLICY "Users manage own wishlist"
ON public.wishlists
FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own wishlist items"
ON public.wishlist_items;

CREATE POLICY "Users manage own wishlist items"
ON public.wishlist_items
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.wishlists w
        WHERE w.id = wishlist_items.wishlist_id
          AND w.user_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.wishlists w
        WHERE w.id = wishlist_items.wishlist_id
          AND w.user_id = auth.uid()
    )
);

-- =====================================================
-- 15. COUPONS
-- =====================================================

DROP POLICY IF EXISTS "Admin manage coupons"
ON public.coupons;

CREATE POLICY "Admin manage coupons"
ON public.coupons
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 16. ORDERS
-- =====================================================

DROP POLICY IF EXISTS "Users read own orders or admin"
ON public.orders;

CREATE POLICY "Users read own orders or admin"
ON public.orders
FOR SELECT TO authenticated
USING (
    auth.uid() = user_id OR public.is_admin()
);

-- Order items

DROP POLICY IF EXISTS "Users read own order items or admin"
ON public.order_items;

CREATE POLICY "Users read own order items or admin"
ON public.order_items
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.orders o
        WHERE o.id = order_items.order_id
          AND (
              o.user_id = auth.uid()
              OR public.is_admin()
          )
    )
);

-- Order status history

DROP POLICY IF EXISTS "Users read own order history or admin"
ON public.order_status_history;

CREATE POLICY "Users read own order history or admin"
ON public.order_status_history
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.orders o
        WHERE o.id = order_status_history.order_id
          AND (
              o.user_id = auth.uid()
              OR public.is_admin()
          )
    )
);

-- Shipments

DROP POLICY IF EXISTS "Users read own shipments or admin"
ON public.shipments;

CREATE POLICY "Users read own shipments or admin"
ON public.shipments
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.orders o
        WHERE o.id = shipments.order_id
          AND (
              o.user_id = auth.uid()
              OR public.is_admin()
          )
    )
);

-- =====================================================
-- 17. REVIEWS
-- Prevent customers approving their own reviews
-- =====================================================

DROP POLICY IF EXISTS "Public read approved reviews"
ON public.reviews;

DROP POLICY IF EXISTS "Authenticated users create own review"
ON public.reviews;

DROP POLICY IF EXISTS "Customers create own unapproved review"
ON public.reviews;

DROP POLICY IF EXISTS "Users update own review or admin"
ON public.reviews;

DROP POLICY IF EXISTS "Admin delete reviews"
ON public.reviews;

DROP POLICY IF EXISTS "Admins manage reviews"
ON public.reviews;

CREATE POLICY "Public read approved reviews"
ON public.reviews
FOR SELECT
USING (
    is_approved = true
    OR auth.uid() = user_id
    OR public.is_admin()
);

CREATE POLICY "Customers create own unapproved review"
ON public.reviews
FOR INSERT TO authenticated
WITH CHECK (
    auth.uid() = user_id
    AND is_approved = false
);

CREATE POLICY "Users update own review or admin"
ON public.reviews
FOR UPDATE TO authenticated
USING (
    auth.uid() = user_id
    OR public.is_admin()
)
WITH CHECK (
    public.is_admin()
    OR (
        auth.uid() = user_id
        AND is_approved = false
    )
);

CREATE POLICY "Admins manage reviews"
ON public.reviews
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 18. NOTIFICATIONS
-- =====================================================

DROP POLICY IF EXISTS "Users read own notifications"
ON public.notifications;

CREATE POLICY "Users read own notifications"
ON public.notifications
FOR SELECT TO authenticated
USING (
    auth.uid() = user_id
    OR public.is_admin()
);

DROP POLICY IF EXISTS "Users mark own notifications read"
ON public.notifications;

CREATE POLICY "Users mark own notifications read"
ON public.notifications
FOR UPDATE TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Restrict direct client updates to read status.
REVOKE UPDATE ON public.notifications
FROM PUBLIC, anon, authenticated;

GRANT UPDATE (is_read)
ON public.notifications
TO authenticated;

-- =====================================================
-- 19. NEWSLETTER
-- =====================================================

DROP POLICY IF EXISTS "Public subscribe newsletter"
ON public.newsletter_subscribers;

CREATE POLICY "Public subscribe newsletter"
ON public.newsletter_subscribers
FOR INSERT TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Admin read newsletter"
ON public.newsletter_subscribers;

CREATE POLICY "Admin read newsletter"
ON public.newsletter_subscribers
FOR SELECT TO authenticated
USING (public.is_admin());

-- =====================================================
-- 20. CONTACT MESSAGES
-- =====================================================

DROP POLICY IF EXISTS "Public submit contact message"
ON public.contact_messages;

CREATE POLICY "Public submit contact message"
ON public.contact_messages
FOR INSERT TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage contact messages"
ON public.contact_messages;

CREATE POLICY "Admin manage contact messages"
ON public.contact_messages
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 21. AUDIT LOGS
-- =====================================================

DROP POLICY IF EXISTS "Admin read audit logs"
ON public.audit_logs;

CREATE POLICY "Admin read audit logs"
ON public.audit_logs
FOR SELECT TO authenticated
USING (public.is_admin());

-- =====================================================
-- 22. WEBSITE SETTINGS
-- =====================================================

DROP POLICY IF EXISTS "Public read safe website settings"
ON public.website_settings;

DROP POLICY IF EXISTS "Admin manage website settings"
ON public.website_settings;

-- Keep settings admin-only until public keys are audited.
CREATE POLICY "Admin manage website settings"
ON public.website_settings
FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- =====================================================
-- 23. SUPABASE STORAGE
-- Product photography only
-- =====================================================

INSERT INTO storage.buckets (
    id,
    name,
    public
)
VALUES (
    'product-media',
    'product-media',
    true
)
ON CONFLICT (id) DO NOTHING;

-- Public product images

DROP POLICY IF EXISTS "Public read product media"
ON storage.objects;

CREATE POLICY "Public read product media"
ON storage.objects
FOR SELECT
USING (
    bucket_id = 'product-media'
);

-- Administrator uploads

DROP POLICY IF EXISTS "Admin upload product media"
ON storage.objects;

CREATE POLICY "Admin upload product media"
ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
    bucket_id = 'product-media'
    AND public.is_admin()
);

-- Administrator updates

DROP POLICY IF EXISTS "Admin update product media"
ON storage.objects;

CREATE POLICY "Admin update product media"
ON storage.objects
FOR UPDATE TO authenticated
USING (
    bucket_id = 'product-media'
    AND public.is_admin()
)
WITH CHECK (
    bucket_id = 'product-media'
    AND public.is_admin()
);

-- Administrator deletion

DROP POLICY IF EXISTS "Admin delete product media"
ON storage.objects;

CREATE POLICY "Admin delete product media"
ON storage.objects
FOR DELETE TO authenticated
USING (
    bucket_id = 'product-media'
    AND public.is_admin()
);

-- =====================================================
-- 24. COMMIT TRANSACTION
-- =====================================================

COMMIT;

-- =====================================================
-- 25. VERIFY ALL RLS POLICIES
-- =====================================================

SELECT
    schemaname,
    tablename,
    policyname,
    cmd,
    roles
FROM pg_policies
WHERE schemaname IN ('public', 'storage')
ORDER BY schemaname, tablename, policyname;
