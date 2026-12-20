/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/layout/Layout';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ShopPage = lazy(() => import('./pages/ShopPage').then((m) => ({ default: m.ShopPage })));
const CollectionsPage = lazy(() => import('./pages/CollectionsPage').then((m) => ({ default: m.CollectionsPage })));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })));
const AtelierGalleryPage = lazy(() => import('./pages/AtelierGalleryPage').then((m) => ({ default: m.AtelierGalleryPage })));
const FragranceFinderPage = lazy(() => import('./pages/FragranceFinderPage').then((m) => ({ default: m.FragranceFinderPage })));
const AboutPage = lazy(() => import('./pages/EditorialPages').then((m) => ({ default: m.AboutPage })));
const CraftsmanshipPage = lazy(() => import('./pages/EditorialPages').then((m) => ({ default: m.CraftsmanshipPage })));
const JournalPage = lazy(() => import('./pages/EditorialPages').then((m) => ({ default: m.JournalPage })));
const ContactPage = lazy(() => import('./pages/EditorialPages').then((m) => ({ default: m.ContactPage })));
const SearchPage = lazy(() => import('./pages/EditorialPages').then((m) => ({ default: m.SearchPage })));
const FaqPage = lazy(() => import('./pages/EditorialPages').then((m) => ({ default: m.FaqPage })));
const LegalPage = lazy(() => import('./pages/EditorialPages').then((m) => ({ default: m.LegalPage })));
const NotFoundPage = lazy(() => import('./pages/EditorialPages').then((m) => ({ default: m.NotFoundPage })));
const LoginPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.ResetPasswordPage })));
const AuthCallbackPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.AuthCallbackPage })));
const CartPage = lazy(() => import('./pages/CommercePages').then((m) => ({ default: m.CartPage })));
const WishlistPage = lazy(() => import('./pages/CommercePages').then((m) => ({ default: m.WishlistPage })));
const CheckoutPage = lazy(() => import('./pages/CommercePages').then((m) => ({ default: m.CheckoutPage })));
const OrderConfirmationPage = lazy(() => import('./pages/CommercePages').then((m) => ({ default: m.OrderConfirmationPage })));
const TrackOrderPage = lazy(() => import('./pages/CommercePages').then((m) => ({ default: m.TrackOrderPage })));
const AccountDashboardPage = lazy(() => import('./pages/AccountDashboardPage').then((m) => ({ default: m.AccountDashboardPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#080808]">
      <p className="font-display text-2xl tracking-[0.22em] text-[#D4AF37]">AURAYAN</p>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Layout><HomePage /></Layout>} />
            <Route path="/shop" element={<Layout><ShopPage /></Layout>} />
            <Route path="/collections" element={<Layout><CollectionsPage /></Layout>} />
            <Route path="/product/:slug" element={<Layout><ProductDetailPage /></Layout>} />
            <Route path="/atelier" element={<Layout hideFooter><AtelierGalleryPage /></Layout>} />
            <Route path="/atelier/:slug" element={<Layout hideFooter><AtelierGalleryPage /></Layout>} />
            <Route path="/viewer" element={<Navigate to="/atelier" replace />} />
            <Route path="/viewer/:slug" element={<Navigate to="/atelier" replace />} />
            <Route path="/fragrance-finder" element={<Layout><FragranceFinderPage /></Layout>} />
            <Route path="/about" element={<Layout><AboutPage /></Layout>} />
            <Route path="/craftsmanship" element={<Layout><CraftsmanshipPage /></Layout>} />
            <Route path="/journal" element={<Layout><JournalPage /></Layout>} />
            <Route path="/contact" element={<Layout><ContactPage /></Layout>} />
            <Route path="/search" element={<Layout><SearchPage /></Layout>} />
            <Route path="/faq" element={<Layout><FaqPage /></Layout>} />
            <Route path="/login" element={<Layout><LoginPage /></Layout>} />
            <Route path="/register" element={<Layout><RegisterPage /></Layout>} />
            <Route path="/forgot-password" element={<Layout><ForgotPasswordPage /></Layout>} />
            <Route path="/reset-password" element={<Layout><ResetPasswordPage /></Layout>} />
            <Route path="/auth/callback" element={<Layout><AuthCallbackPage /></Layout>} />
            <Route path="/cart" element={<Layout><CartPage /></Layout>} />
            <Route path="/wishlist" element={<Layout><WishlistPage /></Layout>} />
            <Route path="/checkout" element={<Layout><CheckoutPage /></Layout>} />
            <Route path="/order-confirmation/:orderNumber" element={<Layout><OrderConfirmationPage /></Layout>} />
            <Route path="/track-order" element={<Layout><TrackOrderPage /></Layout>} />
            <Route path="/account" element={<Layout><AccountDashboardPage /></Layout>} />
            <Route path="/admin" element={<Layout><AdminDashboardPage /></Layout>} />
            <Route path="/legal/:section" element={<Layout><LegalPage /></Layout>} />
            <Route path="*" element={<Layout><NotFoundPage /></Layout>} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
