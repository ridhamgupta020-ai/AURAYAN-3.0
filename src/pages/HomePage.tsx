import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowRight, Eye } from 'lucide-react';
import { HERO_CAMPAIGN_IMAGE } from '../data/catalog';
import { useAurayanStore } from '../store/useAurayanStore';
import { ProductCard } from '../components/ui/ProductCard';
import { FragranceParticlesCanvas } from '../components/cinematic/FragranceParticlesCanvas';
import { ScrollBottleDissection } from '../components/cinematic/ScrollBottleDissection';
import { HorizontalShowcase } from '../components/cinematic/HorizontalShowcase';

gsap.registerPlugin(ScrollTrigger);

interface OpeningChapter {
  index: string;
  label: string;
  title: string;
  copy: string;
}

const OPENING_CHAPTERS: OpeningChapter[] = [
  {
    index: '01',
    label: 'Alignment',
    title: 'Sealed in Smoked Obsidian',
    copy: 'Photographed straight-on against dark volcanic stone so every bevel, engraved plaque, and metallic edge sits in calm architectural balance.',
  },
  {
    index: '02',
    label: 'Compression',
    title: 'The Weighted Magnetic Lift',
    copy: 'As you scroll, the camera pushes closer while the isolated cap layer rises vertically along its true studio seam — fully reversible in both directions.',
  },
  {
    index: '03',
    label: 'Reveal',
    title: 'Machined Gold Atomizer Core',
    copy: 'Beneath the collar, the real macro gold atomizer photograph emerges surrounded by drifting Canvas 2D mist particles and warm rim light.',
  },
  {
    index: '04',
    label: 'Presentation',
    title: 'Layered Depth Without 3D',
    copy: 'The vessel eases smoothly aside to frame olfactory notes and bottle specifications — zero WebGL, zero GLB downloads, crisp native photography.',
  },
];

export function HomePage() {
  const products = useAurayanStore((s) => s.products);
  const heroRef = useRef<HTMLElement>(null);
  const heroBgRef = useRef<HTMLImageElement>(null);
  const heroCopyRef = useRef<HTMLDivElement>(null);
  const openingSectionRef = useRef<HTMLElement>(null);

  const [openingProgress, setOpeningProgress] = useState(0);
  const [featuredIdx, setFeaturedIdx] = useState(0);

  const featuredProduct = products[featuredIdx] ?? products[0];

  // Mouse-controlled parallax on Hero (strictly CSS transform3d, paused when reduced-motion)
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const onMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, {
          x: nx * -24,
          y: ny * -16,
          scale: 1.055,
          duration: 0.75,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    };

    const onLeave = () => {
      if (heroBgRef.current) {
        gsap.to(heroBgRef.current, { x: 0, y: 0, scale: 1.03, duration: 0.95, ease: 'power3.out' });
      }
    };

    hero.addEventListener('pointermove', onMove);
    hero.addEventListener('pointerleave', onLeave);
    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  // GSAP Hero Entrance + Lenis + Scroll-Driven Bottle Opening Scrub Timeline
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setOpeningProgress(0.75);
      return;
    }

    const ctx = gsap.context(() => {
      if (heroCopyRef.current) {
        gsap.from(heroCopyRef.current.children, {
          y: 26,
          opacity: 0,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      }
    }, heroRef);

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenis.on('scroll', ScrollTrigger.update);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const trigger = ScrollTrigger.create({
      trigger: openingSectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const next = Math.round(self.progress * 200) / 200;
        setOpeningProgress((prev) => (prev === next ? prev : next));
      },
    });

    return () => {
      cancelAnimationFrame(rafId);
      trigger.kill();
      lenis.destroy();
      ctx.revert();
    };
  }, []);

  // Derive smooth reversible choreography values from 0..1 scroll progress
  const activeChapterIdx = Math.min(
    OPENING_CHAPTERS.length - 1,
    Math.floor(openingProgress * OPENING_CHAPTERS.length),
  );
  const activeChapter = OPENING_CHAPTERS[activeChapterIdx] ?? OPENING_CHAPTERS[0];

  // 0..0.18: center & subtle zoom; 0.18..0.72: cap lifts & atomizer reveals; 0.72..1: shift slightly left
  const capOpenAmount = Math.max(0, Math.min(1, (openingProgress - 0.12) / 0.56));
  const stageZoom = 1 + Math.min(1, openingProgress / 0.65) * 0.12 - Math.max(0, (openingProgress - 0.72) / 0.28) * 0.04;
  const stageShiftX =
    openingProgress > 0.7
      ? -((openingProgress - 0.7) / 0.3) * 8
      : (1 - Math.min(1, openingProgress / 0.18)) * 3;

  return (
    <div className="bg-[#080808] text-[#F5F1E8] overflow-x-clip">
      {/* 1. Full-Viewport Cinematic Hero (Pure Photography + Parallax + Canvas 2D Particles) */}
      <section
        ref={heroRef}
        className="relative min-h-[calc(100vh-4rem)] w-full overflow-hidden flex items-end"
        style={{ perspective: '1200px' }}
      >
        <img
          ref={heroBgRef}
          src={HERO_CAMPAIGN_IMAGE}
          alt="AURAYAN smoked obsidian glass perfume bottle on dark volcanic stone in warm golden rim light"
          referrerPolicy="no-referrer"
          fetchPriority="high"
          decoding="sync"
          className="absolute inset-0 h-full w-full object-cover object-center scale-[1.03] will-change-transform"
        />

        {/* Dramatic layered gold rim scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(8,8,8,0.95) 0%, rgba(8,8,8,0.72) 48%, rgba(8,8,8,0.34) 100%), linear-gradient(to top, rgba(8,8,8,0.96) 0%, rgba(8,8,8,0.12) 45%, rgba(8,8,8,0.4) 100%)',
          }}
        />

        {/* Canvas 2D Ambient Gold Dust */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <FragranceParticlesCanvas accentHex="#D4AF37" count={38} burstIntensity={0.18} />
        </div>

        <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12 pb-16 pt-28 sm:pb-24">
          <div ref={heroCopyRef} className="max-w-2xl space-y-6">
            <p className="text-xs tracking-[0.2em] text-[#D4AF37]">
              AURAYAN 2.0 · Haute Parfumerie · Collection 2026
            </p>
            <h1 className="font-display text-[clamp(2.85rem,6.4vw,5.6rem)] font-medium leading-[1.0] text-[#F5F1E8]">
              Architecture of Shadow and Gold
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#CFC9BC] sm:text-lg">
              Six signature extraits revealed through layered studio photography, reversible cap-opening choreography, and atmospheric environments.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="inline-flex h-12 items-center gap-2.5 bg-[#D4AF37] px-7 text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors whitespace-nowrap"
              >
                <span>Discover Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/atelier/aurayan-noir"
                className="inline-flex h-12 items-center gap-2 border aurayan-hairline bg-[#080808]/65 px-6 text-xs font-medium text-[#F5F1E8] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
              >
                <Eye className="h-4 w-4" />
                <span>Open Image Atelier</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Scroll-Driven Bottle Opening Section (CSS clip-path + Macro Atomizer + Canvas 2D Mist) */}
      <section
        ref={openingSectionRef}
        className="relative border-t aurayan-hairline bg-[#080808]"
        aria-label="Scroll-driven bottle opening sequence"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
          {/* Left Sticky Photographic Stage */}
          <div className="relative lg:sticky lg:top-16 lg:col-span-7 lg:h-[calc(100vh-4rem)] flex flex-col justify-center border-b lg:border-b-0 lg:border-r aurayan-hairline bg-[#080808] p-4 sm:p-8 lg:p-10">
            <div className="w-full overflow-hidden border aurayan-hairline bg-[#080808]">
              {featuredProduct && (
                <ScrollBottleDissection
                  product={featuredProduct}
                  openProgress={capOpenAmount}
                  shiftXPercent={stageShiftX}
                  zoom={stageZoom}
                />
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] text-[#D4AF37] tabular-nums">
                  {activeChapter.index} · {activeChapter.label} · Cap {Math.round(capOpenAmount * 100)}%
                </p>
                <p className="font-display text-2xl text-[#F5F1E8]">{featuredProduct?.name}</p>
              </div>

              {/* Switch which bottle is opened in the scroll stage */}
              <div className="flex flex-wrap items-center gap-1.5">
                {products.slice(0, 4).map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setFeaturedIdx(idx)}
                    className={`h-8 px-2.5 text-[11px] border transition-colors cursor-pointer whitespace-nowrap ${
                      featuredIdx === idx
                        ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808] font-semibold'
                        : 'aurayan-hairline text-[#B5AEA0] hover:text-[#F5F1E8]'
                    }`}
                  >
                    {p.name.replace(/^AURAYAN\s+/i, '').split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Reversible Scroll Chapters */}
          <div className="lg:col-span-5 px-5 sm:px-8 lg:px-12 py-12 lg:py-24 space-y-16 lg:space-y-44">
            {OPENING_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeChapterIdx;
              return (
                <div
                  key={chapter.index}
                  className={`transition-opacity duration-300 ${
                    isActive ? 'opacity-100' : 'opacity-60 hover:opacity-95'
                  }`}
                >
                  <p className="font-mono text-xs text-[#D4AF37] tabular-nums">
                    {chapter.index} / 04 · {chapter.label}
                  </p>
                  <h2 className="mt-3 font-display text-3xl sm:text-4xl font-medium text-[#F5F1E8] leading-tight">
                    {chapter.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[#B5AEA0] max-w-md">
                    {chapter.copy}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setOpeningProgress(
                          idx === 0 ? 0 : idx === 1 ? 0.36 : idx === 2 ? 0.68 : 0.96,
                        )
                      }
                      className={`h-9 px-4 text-xs font-medium border transition-colors cursor-pointer ${
                        isActive
                          ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808]'
                          : 'aurayan-hairline text-[#F5F1E8] hover:border-[#D4AF37]'
                      }`}
                    >
                      {isActive ? 'Active Frame' : 'Preview Frame'}
                    </button>
                    <Link
                      to={`/atelier/${featuredProduct?.slug ?? 'aurayan-noir'}`}
                      className="text-xs text-[#D4AF37] hover:text-[#E2C567] transition-colors border-b border-[#D4AF37]/40 pb-0.5"
                    >
                      Open manual scrubber →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Pinned Vertical-Scroll Horizontal Showcase for All Six Fragrances */}
      <HorizontalShowcase products={products} />

      {/* 4. Signature Collection Grid (All 6 Demonstration Fragrances) */}
      <section className="border-t aurayan-hairline bg-[#0B0B0A] py-20 sm:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-12 border-b aurayan-hairline">
            <div className="space-y-2">
              <p className="text-xs text-[#D4AF37]">Demonstration Catalogue · Six Creations</p>
              <h2 className="font-display text-4xl sm:text-5xl font-medium text-[#F5F1E8]">
                The Signature Collection
              </h2>
            </div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-sm text-[#F5F1E8] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
            >
              <span>Filter &amp; compare all</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Craftsmanship & Fragrance Finder Bridge */}
      <section className="border-t aurayan-hairline bg-[#080808] py-20 sm:py-24">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-12">
          <div className="border aurayan-hairline bg-[#10100F] p-8 sm:p-12 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-xs text-[#D4AF37]">Consultation</p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#F5F1E8]">
                Discover your signature profile
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#B5AEA0] max-w-lg">
                Answer four brief preferences covering fragrance family, evening mood, season, and intensity to match with your ideal extrait.
              </p>
            </div>
            <div>
              <Link
                to="/fragrance-finder"
                className="inline-flex h-11 items-center gap-2 bg-[#D4AF37] px-6 text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors"
              >
                <span>Open Fragrance Finder</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="border aurayan-hairline bg-[#0C1C16] p-8 sm:p-12 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-xs text-[#D4AF37]">Craftsmanship &amp; Checkout</p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#F5F1E8]">
                Dispatched directly with Cash on Delivery
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#D0CAC0] max-w-lg">
                Every demonstration order separates payment status from fulfillment stages, with live tracking from Pending through Delivered and zero online payment gateways required.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/craftsmanship"
                className="inline-flex h-11 items-center gap-2 border aurayan-hairline-gold px-6 text-xs font-medium text-[#F5F1E8] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
              >
                Read Craftsmanship
              </Link>
              <Link
                to="/track-order"
                className="inline-flex h-11 items-center gap-2 text-xs text-[#D4AF37] hover:text-[#E2C567] transition-colors"
              >
                Track an Order →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
