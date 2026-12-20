import { useState, type FormEvent, type MouseEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Layers, Star, ZoomIn, ZoomOut } from 'lucide-react';
import { MACRO_ATOMIZER_IMAGE } from '../data/catalog';
import { useAurayanStore } from '../store/useAurayanStore';
import { formatMoney } from '../utils/commerce';
import { ProductMedia } from '../components/ui/ProductMedia';
import { ScrollBottleDissection } from '../components/cinematic/ScrollBottleDissection';

type MediaMode = 'photo' | 'cap' | 'atomizer' | 'environment';

export function ProductDetailPage() {
  const { slug } = useParams();
  const products = useAurayanStore((s) => s.products);
  const addToCart = useAurayanStore((s) => s.addToCart);
  const toggleWishlist = useAurayanStore((s) => s.toggleWishlist);
  const wishlist = useAurayanStore((s) => s.wishlist);
  const addReview = useAurayanStore((s) => s.addReview);

  const product = products.find((p) => p.slug === slug) ?? products[0];
  const [selectedVariantId, setSelectedVariantId] = useState(
    (product.variants.find((v) => v.isDefault) ?? product.variants[0])?.id,
  );
  const [mediaMode, setMediaMode] = useState<MediaMode>('photo');
  const [capProgress, setCapProgress] = useState(0.75);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const [reviewName, setReviewName] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const isWishlisted = wishlist.includes(product.id);

  const notesByLayer = {
    top: product.notes.filter((n) => n.layer === 'top'),
    heart: product.notes.filter((n) => n.layer === 'heart'),
    base: product.notes.filter((n) => n.layer === 'base'),
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !reviewBody.trim()) return;
    addReview(product.id, reviewName || 'Guest Collector', reviewRating, reviewTitle, reviewBody);
    setReviewName('');
    setReviewTitle('');
    setReviewBody('');
  };

  const handleZoomMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setOrigin({
      x: Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)),
    });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-10 sm:py-16 space-y-20">
      <nav aria-label="Breadcrumb" className="text-xs text-[#8B8477] flex items-center gap-2">
        <Link to="/" className="hover:text-[#F5F1E8]">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-[#F5F1E8]">Shop</Link>
        <span>/</span>
        <span className="text-[#F5F1E8]">{product.name}</span>
      </nav>

      {/* Main Contiguous PDP Split */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 space-y-4">
          {mediaMode === 'cap' ? (
            <div className="space-y-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden border aurayan-hairline bg-[#080808]">
                <ScrollBottleDissection product={product} openProgress={capProgress} />
              </div>
              <div className="flex items-center gap-4 border aurayan-hairline bg-[#0E0E0D] px-4 py-2.5 text-xs">
                <label htmlFor="pdp-cap-slider" className="text-[#CFC9BC] whitespace-nowrap">
                  Cap Opening
                </label>
                <input
                  id="pdp-cap-slider"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(capProgress * 100)}
                  onChange={(e) => setCapProgress(Number(e.target.value) / 100)}
                  className="flex-1 accent-[#D4AF37] cursor-pointer"
                />
                <span className="font-mono text-[#D4AF37] tabular-nums w-9 text-right">
                  {Math.round(capProgress * 100)}%
                </span>
              </div>
            </div>
          ) : (
            <div
              onClick={() => setZoomed((z) => !z)}
              onMouseMove={handleZoomMove}
              onMouseLeave={() => setZoomed(false)}
              className={`relative aspect-[4/3] w-full overflow-hidden border aurayan-hairline bg-[#0E0E0D] ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              {mediaMode === 'photo' ? (
                <div
                  className="h-full w-full transition-transform duration-200 ease-out"
                  style={{
                    transform: zoomed ? 'scale(2.0)' : 'scale(1)',
                    transformOrigin: `${origin.x}% ${origin.y}%`,
                  }}
                >
                  <ProductMedia product={product} />
                </div>
              ) : (
                <img
                  src={mediaMode === 'atomizer' ? MACRO_ATOMIZER_IMAGE : product.environmentImageUrl}
                  alt={`${product.name} — ${mediaMode}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-200 ease-out"
                  style={{
                    transform: zoomed ? 'scale(2.0)' : 'scale(1)',
                    transformOrigin: `${origin.x}% ${origin.y}%`,
                  }}
                />
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                className="absolute right-3 bottom-3 inline-flex h-8 items-center gap-1.5 border aurayan-hairline bg-[#080808]/85 px-2.5 text-[11px] text-[#F5F1E8] hover:border-[#D4AF37] cursor-pointer"
              >
                {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                <span>{zoomed ? 'Reset' : 'Zoom'}</span>
              </button>
            </div>
          )}

          {/* Photo Gallery Mode Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {(
              [
                { id: 'photo', label: 'Studio Photo' },
                { id: 'cap', label: 'Cap Opening' },
                { id: 'atomizer', label: 'Macro Atomizer' },
                { id: 'environment', label: 'Environment' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMediaMode(tab.id);
                  setZoomed(false);
                }}
                className={`inline-flex h-9 items-center gap-1.5 px-4 text-xs border transition-colors cursor-pointer whitespace-nowrap ${
                  mediaMode === tab.id
                    ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808] font-semibold'
                    : 'aurayan-hairline text-[#B5AEA0] hover:text-[#F5F1E8]'
                }`}
              >
                {tab.id === 'cap' && <Layers className="h-3.5 w-3.5" />}
                <span>{tab.label}</span>
              </button>
            ))}
            <Link
              to={`/atelier/${product.slug}`}
              className="ml-auto text-xs text-[#D4AF37] hover:text-[#E2C567] transition-colors whitespace-nowrap"
            >
              Full-screen Image Atelier →
            </Link>
          </div>
        </div>

        {/* Sticky Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 border aurayan-hairline bg-[#0E0E0D] p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <p className="text-xs text-[#D4AF37]">
              {product.collectionName} · {product.concentration}
            </p>
            <h1 className="font-display text-4xl text-[#F5F1E8]">{product.name}</h1>
            <p className="text-sm text-[#B5AEA0]">{product.subtitle}</p>
            <div className="flex items-center gap-2 pt-1 text-xs text-[#B5AEA0]">
              <Star className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]" />
              <span className="font-mono tabular-nums text-[#F5F1E8]">{product.ratingAvg.toFixed(2)}</span>
              <span>· {product.reviewCount} reviews</span>
              <span>· Demonstration product</span>
            </div>
          </div>

          {variant && (
            <div className="flex items-baseline justify-between border-y aurayan-hairline py-4">
              <span className="font-mono text-2xl tabular-nums text-[#F5F1E8]">
                {formatMoney(variant.priceCents)}
              </span>
              <span className="text-xs text-[#B5AEA0] font-mono tabular-nums">
                {variant.stockOnHand > 0 ? `${variant.stockOnHand} in stock` : 'Out of stock'}
              </span>
            </div>
          )}

          {/* Variant Selector */}
          <div className="space-y-2.5">
            <p className="text-xs text-[#B5AEA0]">Select volume</p>
            <div className="grid grid-cols-3 gap-2.5">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`flex flex-col items-center border py-3 px-2 text-center transition-colors cursor-pointer ${
                    v.id === variant?.id
                      ? 'aurayan-hairline-gold bg-[#D4AF37]/12 text-[#F5F1E8]'
                      : 'aurayan-hairline text-[#B5AEA0] hover:border-[#D4AF37]/40'
                  }`}
                >
                  <span className="text-xs font-semibold">{v.volumeMl} ml</span>
                  <span className="mt-0.5 font-mono text-[11px] tabular-nums">{formatMoney(v.priceCents)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              disabled={!variant || variant.stockOnHand === 0}
              onClick={() => variant && addToCart(product, variant.id, 1)}
              className="flex-1 h-12 bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Add to Bag — Cash on Delivery
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className="flex h-12 w-12 items-center justify-center border aurayan-hairline text-[#F5F1E8] hover:border-[#D4AF37] transition-colors cursor-pointer"
            >
              <Heart className="h-4 w-4" fill={isWishlisted ? '#D4AF37' : 'none'} stroke={isWishlisted ? '#D4AF37' : 'currentColor'} />
            </button>
          </div>

          <div className="space-y-2 text-xs text-[#B5AEA0] border-t aurayan-hairline pt-4">
            <p>Longevity: {product.longevity} · Sillage: {product.sillage}</p>
            <p>Season: {product.season.join(', ')}</p>
            <p>Complimentary delivery on orders above $180. Payment collected strictly upon delivery.</p>
          </div>
        </div>
      </div>

      {/* Fragrance Pyramid & Story */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 border-t aurayan-hairline pt-14">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs text-[#D4AF37]">Olfactory Architecture</p>
          <h2 className="font-display text-3xl text-[#F5F1E8]">The Composition</h2>
          <p className="text-sm leading-relaxed text-[#B5AEA0]">{product.description}</p>
          <p className="text-sm leading-relaxed text-[#8B8477]">{product.story}</p>
        </div>
        <div className="lg:col-span-7 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {(['top', 'heart', 'base'] as const).map((layer) => (
            <div key={layer} className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-4">
              <h3 className="font-display text-xl capitalize text-[#D4AF37]">{layer} Notes</h3>
              <ul className="space-y-3">
                {notesByLayer[layer].map((n) => (
                  <li key={n.name} className="border-b aurayan-hairline pb-2 last:border-b-0">
                    <p className="text-sm text-[#F5F1E8]">{n.name}</p>
                    <p className="text-xs text-[#8B8477]">{n.origin}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="grid grid-cols-1 gap-12 lg:grid-cols-12 border-t aurayan-hairline pt-14">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-display text-3xl text-[#F5F1E8]">Collector Notes</h2>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-[#B5AEA0]">No collector notes yet. Share the first impression of this demonstration edition.</p>
          ) : (
            <div className="space-y-5">
              {product.reviews.map((rev) => (
                <article key={rev.id} className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-medium text-[#F5F1E8]">{rev.title}</p>
                    <span className="font-mono text-xs text-[#D4AF37] tabular-nums">{rev.rating}/5</span>
                  </div>
                  <p className="text-sm text-[#B5AEA0]">{rev.body}</p>
                  <p className="text-xs text-[#8B8477]">
                    {rev.authorName} · {rev.createdAt}{rev.verifiedPurchase ? ' · Verified order' : ''}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={handleReviewSubmit} className="lg:col-span-5 border aurayan-hairline bg-[#0E0E0D] p-7 space-y-4">
          <h3 className="font-display text-2xl text-[#F5F1E8]">Write a Note</h3>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Your name"
              value={reviewName}
              onChange={(e) => setReviewName(e.target.value)}
              className="h-10 border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]"
            />
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              aria-label="Rating"
              className="h-10 border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Stars</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            placeholder="Headline"
            value={reviewTitle}
            onChange={(e) => setReviewTitle(e.target.value)}
            className="h-10 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]"
          />
          <textarea
            required
            rows={4}
            placeholder="Share your impression of opening, heart, and longevity..."
            value={reviewBody}
            onChange={(e) => setReviewBody(e.target.value)}
            className="w-full border aurayan-hairline bg-[#111110] p-3 text-sm text-[#F5F1E8]"
          />
          <button
            type="submit"
            className="h-10 w-full bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors cursor-pointer"
          >
            Submit Review
          </button>
        </form>
      </section>
    </div>
  );
}
