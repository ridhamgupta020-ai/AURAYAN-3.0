import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAurayanStore } from '../../store/useAurayanStore';

const NAV_LINKS = [
  { to: '/shop', label: 'Shop' },
  { to: '/collections', label: 'Collections' },
  { to: '/atelier', label: 'Atelier' },
  { to: '/fragrance-finder', label: 'Finder' },
  { to: '/journal', label: 'Journal' },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const cart = useAurayanStore((s) => s.cart);
  const setCartDrawerOpen = useAurayanStore((s) => s.setCartDrawerOpen);
  const bagCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b aurayan-hairline bg-[#101010]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 md:gap-8 px-4 sm:px-8 lg:px-12">
        {/* Zone 1: Single-element display wordmark */}
        <Link
          to="/"
          className="font-display text-lg sm:text-2xl font-semibold tracking-[0.16em] sm:tracking-[0.22em] text-[#F5F1E8] hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0"
        >
          AURAYAN
        </Link>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm text-[#B5AEA0]"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 transition-colors border-b ${
                  isActive
                    ? 'text-[#F5F1E8] border-[#D4AF37]'
                    : 'border-transparent hover:text-[#F5F1E8] hover:border-[#D4AF37]/40'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Primary action + essential retail triggers */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <Link
            to="/search"
            aria-label="Search fragrances"
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center text-[#B5AEA0] hover:text-[#F5F1E8] transition-colors shrink-0"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </Link>
          <Link
            to="/account"
            aria-label="Account dashboard"
            className="hidden sm:flex h-10 w-10 items-center justify-center text-[#B5AEA0] hover:text-[#F5F1E8] transition-colors shrink-0"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </Link>
          <Link to="/wishlist" aria-label="Wishlist" className="hidden sm:flex h-10 w-9 items-center justify-center text-[#B5AEA0] hover:text-[#F5F1E8] transition-colors">
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.6} />
          </Link>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(true)}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className="inline-flex h-9 sm:h-10 items-center gap-1.5 px-2 sm:px-3 text-xs text-[#F5F1E8] hover:text-[#B99B70] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.8} />
            <span className="tabular-nums">{bagCount}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="flex md:hidden h-9 w-9 items-center justify-center text-[#F5F1E8] cursor-pointer shrink-0"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-16 z-50 md:hidden overflow-y-auto border-b aurayan-hairline bg-[#101010] px-6 py-8"
        >
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-base text-[#F5F1E8] border-b aurayan-hairline hover:text-[#D4AF37] transition-colors"
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
              <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="py-2 text-[#B5AEA0] hover:text-[#F5F1E8]">
                Wishlist
              </Link>
              <Link to="/track-order" onClick={() => setMobileOpen(false)} className="py-2 text-[#B5AEA0] hover:text-[#F5F1E8]">
                Track Order
              </Link>
              <Link to="/login" onClick={() => setMobileOpen(false)} className="py-2 text-[#B5AEA0] hover:text-[#F5F1E8]">
                Sign In
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
