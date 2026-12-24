import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Eye } from 'lucide-react';
import type { Product } from '../../types/domain';
import { formatMoney } from '../../utils/commerce';
import { FragranceParticlesCanvas } from './FragranceParticlesCanvas';

gsap.registerPlugin(ScrollTrigger);

interface HorizontalShowcaseProps {
  products: Product[];
}

/**
 * Pinned vertical-scroll-controlled horizontal showcase cycling all six
 * fragrances with alternating left/right entrance directions, seamless
 * environment photo transitions, adaptive palette accents, and ingredients.
 */
export function HorizontalShowcase({ products }: HorizontalShowcaseProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track || products.length < 2) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        const slides = gsap.utils.toArray<HTMLElement>('.aurayan-h-slide', track);
        const totalMove = ((slides.length - 1) / slides.length) * 100;

        gsap.to(track, {
          xPercent: -totalMove,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top top',
            end: () => `+=${(slides.length - 1) * Math.round(window.innerHeight * 0.48)}`,
            scrub: 0.75,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(
                slides.length - 1,
                Math.max(0, Math.round(self.progress * (slides.length - 1))),
              );
              setActiveIndex(idx);
            },
          },
        });
      });
    }, wrapper);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [products.length]);

  const activeProduct = products[activeIndex] ?? products[0];

  const jumpToIndex = (idx: number) => {
    setActiveIndex(idx);
    const wrapper = wrapperRef.current;
    if (!wrapper || window.innerWidth < 1024) return;
    const st = ScrollTrigger.getAll().find((t) => t.trigger === wrapper);
    if (st) {
      const target = st.start + (st.end - st.start) * (idx / Math.max(1, products.length - 1));
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={wrapperRef}
      aria-label="Six fragrance environments showcase"
      className="relative w-full overflow-hidden border-t aurayan-hairline bg-[#101010]"
    >
      {/* Desktop Pinned Horizontal Presentation */}
      <div className="hidden lg:block relative h-screen w-full overflow-hidden">
        {/* Global dynamic ambient particles adapting to active fragrance */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <FragranceParticlesCanvas
            accentHex={activeProduct?.accentHex ?? '#D4AF37'}
            count={24}
            burstIntensity={0.22}
          />
        </div>

        <div
          ref={trackRef}
          className="flex h-full will-change-transform"
          style={{ width: `${products.length * 100}%` }}
        >
          {products.map((product, idx) => {
            const reversed = idx % 2 === 1;
            const defaultVariant =
              product.variants.find((v) => v.isDefault) ?? product.variants[0];
            const keyNotes = product.notes.slice(0, 4);

            return (
              <div
                key={product.id}
                className="aurayan-h-slide relative h-full shrink-0 overflow-hidden"
                style={{ width: `${100 / products.length}%` }}
              >
                {/* Full-bleed fragrance environment backdrop */}
                <img
                  src={product.environmentImageUrl}
                  alt={`${product.name} fragrance atmosphere`}
                  referrerPolicy="no-referrer"
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(${reversed ? '270deg' : '90deg'}, rgba(8,8,8,0.92) 0%, ${product.environmentHex}aa 48%, rgba(8,8,8,0.78) 100%), linear-gradient(to top, rgba(8,8,8,0.92) 0%, transparent 45%, rgba(8,8,8,0.55) 100%)`,
                  }}
                />

                <div className="relative z-10 mx-auto flex h-full w-full max-w-[1200px] items-center px-6 xl:px-10 pt-16">
                  <div className="grid w-full min-w-0 grid-cols-12 items-center gap-8 xl:gap-12">
                    {/* Editorial Copy Column */}
                    <div
                      className={`col-span-5 min-w-[280px] space-y-6 ${
                        reversed ? 'order-2 pl-6' : 'order-1 pr-6'
                      }`}
                    >
                      <p
                        className="font-mono text-xs tracking-[0.18em] tabular-nums"
                        style={{ color: product.accentHex }}
                      >
                        {String(idx + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')} · {product.collectionName}
                      </p>
                      <h2 className="font-display text-5xl xl:text-6xl font-medium leading-[1.08] break-words text-[#F5F1E8]">
                        {product.name}
                      </h2>
                      <p className="text-base leading-relaxed text-[#CFC9BC] max-w-md min-w-0 break-words">
                        {product.description}
                      </p>

                      {/* Key Ingredients Grid */}
                      <div className="grid grid-cols-2 gap-x-6 gap-y-3 border-y aurayan-hairline py-5 max-w-md">
                        {keyNotes.map((n) => (
                          <div key={n.name}>
                            <p className="text-xs font-medium text-[#F5F1E8]">{n.name}</p>
                            <p className="text-[11px] text-[#8B8477]">{n.layer} · {n.origin}</p>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        <Link
                          to={`/product/${product.slug}`}
                          className="inline-flex h-11 items-center gap-2 bg-[#D4AF37] px-6 text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors whitespace-nowrap"
                        >
                          <span>
                            Discover · {defaultVariant ? formatMoney(defaultVariant.priceCents) : 'View'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          to={`/atelier/${product.slug}`}
                          className="inline-flex h-11 items-center gap-2 border aurayan-hairline bg-[#080808]/60 px-5 text-xs text-[#F5F1E8] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Inspect Cap Layer</span>
                        </Link>
                      </div>
                    </div>

                    {/* Studio Bottle Frame alternating entrance side */}
                    <div className={`col-span-7 ${reversed ? 'order-1' : 'order-2'}`}>
                      <div
                        className="relative mx-auto aspect-[4/3] w-full max-w-[680px] overflow-hidden border aurayan-hairline bg-[#080808] shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
                        style={{
                          transform: `translate3d(${reversed ? '-12px' : '12px'}, 0, 0)`,
                        }}
                      >
                        <img
                          src={product.imageUrl}
                          alt={`${product.name} — ${product.subtitle}`}
                          referrerPolicy="no-referrer"
                          loading={idx < 2 ? 'eager' : 'lazy'}
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0"
                          style={{
                            boxShadow: `inset 0 0 90px rgba(8,8,8,0.52), inset 0 -2px 0 ${product.accentHex}55`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Progress Navigation Rail */}
        <div className="pointer-events-auto absolute inset-x-0 bottom-6 z-30 mx-auto flex max-w-[1440px] items-center justify-between px-12">
          <div className="flex items-center gap-5">
            {products.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => jumpToIndex(idx)}
                className={`flex items-center gap-2 text-xs transition-colors cursor-pointer ${
                  idx === activeIndex
                    ? 'text-[#F5F1E8]'
                    : 'text-[#8B8477] hover:text-[#CFC9BC]'
                }`}
              >
                <span
                  className="block h-[2px] transition-all duration-300"
                  style={{
                    width: idx === activeIndex ? '28px' : '10px',
                    backgroundColor: idx === activeIndex ? p.accentHex : 'rgba(245,241,232,0.28)',
                  }}
                />
                <span className="font-mono text-[11px] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </button>
            ))}
          </div>
          <p className="text-[11px] font-mono text-[#8B8477]">
            Scroll vertically to transition environments
          </p>
        </div>
      </div>

      {/* Mobile / Tablet Responsive Vertical Editorial Stack (no horizontal overflow) */}
      <div className="lg:hidden divide-y divide-white/10">
        {products.map((product, idx) => {
          const defaultVariant =
            product.variants.find((v) => v.isDefault) ?? product.variants[0];
          return (
            <article key={product.id} className="relative overflow-hidden py-14 px-5 sm:px-8">
              <img
                src={product.environmentImageUrl}
                alt={`${product.name} atmosphere`}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(8,8,8,0.88) 0%, ${product.environmentHex}aa 55%, rgba(8,8,8,0.94) 100%)`,
                }}
              />
              <div className="relative z-10 space-y-5">
                <p
                  className="font-mono text-xs tabular-nums"
                  style={{ color: product.accentHex }}
                >
                  {String(idx + 1).padStart(2, '0')} / {String(products.length).padStart(2, '0')} · {product.collectionName}
                </p>
                <h2 className="font-display text-4xl text-[#F5F1E8]">{product.name}</h2>
                <div className="aspect-[4/3] w-full overflow-hidden border aurayan-hairline bg-[#080808]">
                  <img
                    src={product.imageUrl}
                    alt={`${product.name} — ${product.subtitle}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="text-sm leading-relaxed text-[#CFC9BC]">{product.description}</p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/product/${product.slug}`}
                    className="inline-flex h-10 items-center gap-2 bg-[#D4AF37] px-5 text-xs font-semibold text-[#080808]"
                  >
                    <span>{defaultVariant ? formatMoney(defaultVariant.priceCents) : 'Explore'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to={`/atelier/${product.slug}`}
                    className="inline-flex h-10 items-center gap-2 border aurayan-hairline bg-[#080808]/70 px-4 text-xs text-[#F5F1E8]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  <span>Explore</span>
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
