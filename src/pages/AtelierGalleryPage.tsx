import { useEffect, useState, type MouseEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Layers, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { MACRO_ATOMIZER_IMAGE } from '../data/catalog';
import { useAurayanStore } from '../store/useAurayanStore';
import { formatMoney } from '../utils/commerce';
import { ScrollBottleDissection } from '../components/cinematic/ScrollBottleDissection';

type GalleryMode = 'dissection' | 'studio' | 'atomizer' | 'environment';

/**
 * Pure image-based interactive Atelier replacing the retired 3D Viewer.
 * Provides layered cap-opening inspection, macro gold atomizer close-up,
 * environment photography, click/hover zoom, and honest disclosure regarding
 * pending commercial multi-frame 360° turntable photography.
 */
export function AtelierGalleryPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const products = useAurayanStore((s) => s.products);
  const addToCart = useAurayanStore((s) => s.addToCart);

  const product = products.find((p) => p.slug === slug) ?? products[0];
  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];

  const [mode, setMode] = useState<GalleryMode>('dissection');
  const [openProgress, setOpenProgress] = useState(0.72);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  useEffect(() => {
    setZoomed(false);
    setOrigin({ x: 50, y: 50 });
  }, [product.slug, mode]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#080808] text-[#F5F1E8]">
      {/* Top Sub-bar */}
      <div className="border-b aurayan-hairline bg-[#0B0B0A]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8 lg:px-12 py-3.5">
          <div className="flex items-center gap-4">
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex items-center gap-2 text-xs text-[#B5AEA0] hover:text-[#F5F1E8] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to product</span>
            </Link>
            <span className="text-white/15">|</span>
            <p className="text-xs text-[#D4AF37]">
              Image Atelier · No Runtime 3D
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => navigate(`/atelier/${p.slug}`)}
                className={`h-8 px-3 text-[11px] border transition-colors cursor-pointer whitespace-nowrap ${
                  p.slug === product.slug
                    ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808] font-semibold'
                    : 'aurayan-hairline text-[#B5AEA0] hover:text-[#F5F1E8]'
                }`}
              >
                {p.name.replace(/^AURAYAN\s+/i, '')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Visual Inspection Canvas / Photography Stage */}
        <div className="lg:col-span-8 border-b lg:border-b-0 lg:border-r aurayan-hairline bg-[#080808] p-5 sm:p-8 lg:p-10 space-y-5">
          {mode === 'dissection' ? (
            <div className="border aurayan-hairline overflow-hidden bg-[#080808]">
              <ScrollBottleDissection
                product={product}
                openProgress={openProgress}
                zoom={1 + openProgress * 0.08}
                showAnnotations={showAnnotations}
              />
            </div>
          ) : (
            <div
              onClick={() => setZoomed((z) => !z)}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setZoomed(false)}
              className={`relative aspect-[4/3] w-full overflow-hidden border aurayan-hairline bg-[#0E0E0D] ${
                zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            >
              <img
                src={
                  mode === 'atomizer'
                    ? MACRO_ATOMIZER_IMAGE
                    : mode === 'environment'
                      ? product.environmentImageUrl
                      : product.imageUrl
                }
                alt={`${product.name} — ${mode} view`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-200 ease-out"
                style={{
                  transform: zoomed ? 'scale(2.1)' : 'scale(1)',
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                }}
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                className="absolute right-4 bottom-4 inline-flex h-9 items-center gap-1.5 border aurayan-hairline bg-[#080808]/85 px-3 text-xs text-[#F5F1E8] hover:border-[#D4AF37] cursor-pointer"
              >
                {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                <span>{zoomed ? 'Reset Zoom' : 'Click to Zoom'}</span>
              </button>
            </div>
          )}

          {/* Mode Tabs */}
          <div className="flex flex-wrap items-center gap-2.5">
            {(
              [
                { id: 'dissection', label: 'Cap Layer Opening', icon: Layers },
                { id: 'studio', label: 'Studio Photo', icon: Sparkles },
                { id: 'atomizer', label: 'Macro Atomizer', icon: ZoomIn },
                { id: 'environment', label: 'Environment Backdrop', icon: Sparkles },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`inline-flex h-10 items-center gap-2 border px-4 text-xs transition-colors cursor-pointer whitespace-nowrap ${
                  mode === id
                    ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808] font-semibold'
                    : 'aurayan-hairline text-[#B5AEA0] hover:text-[#F5F1E8] hover:border-[#D4AF37]/40'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Controls & Honest Asset Disclosure */}
        <aside className="lg:col-span-4 p-6 sm:p-8 lg:p-9 space-y-7 bg-[#0B0B0A]">
          <div className="space-y-2 border-b aurayan-hairline pb-5">
            <p className="text-xs text-[#D4AF37]">
              {product.collectionName} · {product.family}
            </p>
            <h1 className="font-display text-4xl text-[#F5F1E8]">{product.name}</h1>
            <p className="text-sm text-[#B5AEA0]">{product.subtitle}</p>
          </div>

          {mode === 'dissection' && (
            <div className="space-y-5 border-b aurayan-hairline pb-6">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="cap-opening-slider" className="text-[#F5F1E8] font-medium">
                  Cap Opening &amp; Mist Scrub
                </label>
                <span className="font-mono text-[#D4AF37] tabular-nums">
                  {Math.round(openProgress * 100)}%
                </span>
              </div>
              <input
                id="cap-opening-slider"
                type="range"
                min={0}
                max={100}
                value={Math.round(openProgress * 100)}
                onChange={(e) => setOpenProgress(Number(e.target.value) / 100)}
                className="w-full accent-[#D4AF37] cursor-pointer"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setOpenProgress(0)}
                  className="h-8 border aurayan-hairline px-3 text-[11px] text-[#CFC9BC] hover:border-[#D4AF37] cursor-pointer"
                >
                  Sealed (0%)
                </button>
                <button
                  type="button"
                  onClick={() => setOpenProgress(0.55)}
                  className="h-8 border aurayan-hairline px-3 text-[11px] text-[#CFC9BC] hover:border-[#D4AF37] cursor-pointer"
                >
                  Mid-Lift (55%)
                </button>
                <button
                  type="button"
                  onClick={() => setOpenProgress(1)}
                  className="h-8 border aurayan-hairline px-3 text-[11px] text-[#CFC9BC] hover:border-[#D4AF37] cursor-pointer"
                >
                  Atomizer Open (100%)
                </button>
              </div>
              <label className="flex items-center gap-2.5 text-xs text-[#B5AEA0] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAnnotations}
                  onChange={(e) => setShowAnnotations(e.target.checked)}
                  className="accent-[#D4AF37]"
                />
                <span>Show layer annotations</span>
              </label>
            </div>
          )}

          {/* Quick Notes */}
          <div className="space-y-3 border-b aurayan-hairline pb-6">
            <h2 className="text-xs font-medium text-[#F5F1E8]">Key Notes</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
              {product.notes.map((n) => (
                <li key={n.name}>
                  <p className="text-[#F5F1E8]">{n.name}</p>
                  <p className="text-[11px] text-[#8B8477]">{n.layer} · {n.origin}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Purchase Action */}
          <div className="space-y-3">
            {defaultVariant && (
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-[#B5AEA0]">{defaultVariant.label}</span>
                <span className="font-mono text-xl tabular-nums text-[#F5F1E8]">
                  {formatMoney(defaultVariant.priceCents)}
                </span>
              </div>
            )}
            <button
              type="button"
              disabled={!defaultVariant || defaultVariant.stockOnHand === 0}
              onClick={() => defaultVariant && addToCart(product, defaultVariant.id, 1)}
              className="h-12 w-full bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] disabled:opacity-40 transition-colors cursor-pointer"
            >
              Add to Bag — Cash on Delivery
            </button>
            <Link
              to={`/product/${product.slug}`}
              className="flex h-10 w-full items-center justify-center border aurayan-hairline text-xs text-[#F5F1E8] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors"
            >
              Select Bottle Size &amp; Reviews
            </Link>
          </div>

          {/* Honest Asset Disclosure (never fake 360° claims) */}
          <div className="border aurayan-hairline bg-[#111110] p-4 space-y-1.5 text-[11px] leading-relaxed text-[#9E988C]">
            <p className="text-[#F5F1E8] font-medium">Photography Asset Note</p>
            <p>
              AURAYAN 2.0 renders strictly with real photography, CSS clip-path masking, and Canvas 2D mist particles — zero WebGL or runtime 3D geometry. Independent transparent PNG cutouts and multi-frame 360° turntable sequences are not yet supplied in this workspace, so no synthetic 360° rotation is claimed.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
