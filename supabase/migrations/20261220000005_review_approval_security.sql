-- =====================================================
-- AURAYAN 3.0
-- Migration 0004: Review Security & Admin Approval
-- Repeatable and non-destructive
-- =====================================================

BEGIN;

-- Enable Row Level Security

ALTER TABLE public.reviews
ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 01. Remove existing conflicting policies
-- =====================================================

DROP POLICY IF EXISTS
"Authenticated users create own review"
ON public.reviews;

DROP POLICY IF EXISTS
"Customers create own unapproved review"
ON public.reviews;

DROP POLICY IF EXISTS
"Users update own review or admin"
ON public.reviews;

DROP POLICY IF EXISTS
"Admins manage reviews"
ON public.reviews;

DROP POLICY IF EXISTS
"Admin delete reviews"
ON public.reviews;

DROP POLICY IF EXISTS
"Public read approved reviews"
ON public.reviews;

-- =====================================================
-- 02. Public review visibility
-- =====================================================

CREATE POLICY "Public read approved reviews"
ON public.reviews
FOR SELECT
TO anon, authenticated
USING (
    is_approved = true
    OR auth.uid() = user_id
    OR public.is_admin()
);

-- =====================================================
-- 03. Customers create unapproved reviews
-- =====================================================

CREATE POLICY "Customers create own unapproved review"
ON public.reviews
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = user_id
    AND is_approved = false
);

-- =====================================================
-- 04. Customers update their own reviews
-- Customers cannot approve their own reviews
-- =====================================================

CREATE POLICY "Users update own review or admin"
ON public.reviews
FOR UPDATE
TO authenticated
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

-- =====================================================
-- 05. Administrator review management
-- =====================================================

CREATE POLICY "Admins manage reviews"
ON public.reviews
FOR ALL
TO authenticated
USING (
    public.is_admin()
)
WITH CHECK (
    public.is_admin()
);

-- =====================================================
-- 06. Commit transaction
-- =====================================================

COMMIT;

-- =====================================================
-- 07. Verify review policies
-- =====================================================

SELECT
    schemaname,
    tablename,
    policyname,
    cmd,
    roles,
    qual,
    with_check
FROM pg_policies
WHERE schemaname = 'public'
AND tablename = 'reviews'
ORDER BY policyname;
