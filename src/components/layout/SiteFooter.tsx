import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAurayanStore } from '../../store/useAurayanStore';

export function SiteFooter() {
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const subscribeNewsletter = useAurayanStore((s) => s.subscribeNewsletter);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    setFeedback(res.message);
    if (res.ok) setEmail('');
  };

  return (
    <footer className="border-t aurayan-hairline bg-[#F5F1E8] text-[#625d54]">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="font-display text-3xl font-semibold tracking-[0.22em] text-[#101010]">
              AURAYAN
            </Link>
            <p className="text-sm leading-relaxed text-[#625d54] max-w-sm">
              A considered collection of fragrances, composed to leave a lasting impression. Product and pricing information is for demonstration until commercial release.
            </p>
            <form onSubmit={handleSubmit} className="pt-2 space-y-2 max-w-sm">
              <label htmlFor="footer-newsletter" className="block text-xs text-[#101010]">
                Private dispatch newsletter
              </label>
              <div className="flex">
                <input
                  id="footer-newsletter"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 flex-1 min-w-0 border border-[#c9c0b1] bg-white/50 px-3.5 text-sm text-[#101010] placeholder:text-[#8B8477] focus:border-[#B99B70] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-11 border border-l-0 border-[#101010] bg-[#101010] px-5 text-xs font-semibold text-[#F5F1E8] hover:bg-[#243c32] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Subscribe
                </button>
              </div>
              {feedback && <p className="text-xs text-[#D4AF37]">{feedback}</p>}
            </form>
          </div>

          <div className="lg:col-span-2 space-y-3 text-sm">
            <h3 className="font-sans text-xs font-semibold text-[#101010]">Boutique</h3>
            <ul className="space-y-2.5">
              <li><Link to="/shop" className="hover:text-[#F5F1E8] transition-colors">Shop All</Link></li>
              <li><Link to="/collections" className="hover:text-[#F5F1E8] transition-colors">Collections</Link></li>
              <li><Link to="/atelier" className="hover:text-[#F5F1E8] transition-colors">Atelier</Link></li>
              <li><Link to="/fragrance-finder" className="hover:text-[#F5F1E8] transition-colors">Fragrance Finder</Link></li>
              <li><Link to="/wishlist" className="hover:text-[#F5F1E8] transition-colors">Wishlist</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3 text-sm">
            <h3 className="font-sans text-xs font-semibold text-[#101010]">Maison</h3>
            <ul className="space-y-2.5">
              <li><Link to="/about" className="hover:text-[#F5F1E8] transition-colors">About Us</Link></li>
              <li><Link to="/craftsmanship" className="hover:text-[#F5F1E8] transition-colors">Craftsmanship</Link></li>
              <li><Link to="/journal" className="hover:text-[#F5F1E8] transition-colors">Journal</Link></li>
              <li><Link to="/faq" className="hover:text-[#F5F1E8] transition-colors">FAQ</Link></li>
              <li><Link to="/contact" className="hover:text-[#F5F1E8] transition-colors">Contact</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3 text-sm">
            <h3 className="font-sans text-xs font-semibold text-[#101010]">Client Care</h3>
            <ul className="space-y-2.5">
              <li><Link to="/track-order" className="hover:text-[#F5F1E8] transition-colors">Track Order</Link></li>
              <li><Link to="/account" className="hover:text-[#F5F1E8] transition-colors">Customer Dashboard</Link></li>
              <li><Link to="/login" className="hover:text-[#F5F1E8] transition-colors">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-[#F5F1E8] transition-colors">Register</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3 text-sm">
            <h3 className="font-sans text-xs font-semibold text-[#101010]">Legal</h3>
            <ul className="space-y-2.5">
              <li><Link to="/legal/privacy" className="hover:text-[#F5F1E8] transition-colors">Privacy Policy</Link></li>
              <li><Link to="/legal/terms" className="hover:text-[#F5F1E8] transition-colors">Terms of Sale</Link></li>
              <li><Link to="/legal/shipping" className="hover:text-[#F5F1E8] transition-colors">Shipping Policy</Link></li>
              <li><Link to="/legal/returns" className="hover:text-[#F5F1E8] transition-colors">Returns &amp; Refunds</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t aurayan-hairline pt-6 text-xs text-[#8B8477] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AURAYAN. Demonstration storefront; product and pricing records are illustrative.</p>
          <p>Cash on Delivery checkout · No online payment gateway integrated</p>
        </div>
      </div>
    </footer>
  );
}
