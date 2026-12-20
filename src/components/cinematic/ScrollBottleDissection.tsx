import type { Product } from '../../types/domain';
import { MACRO_ATOMIZER_IMAGE } from '../../data/catalog';
import { FragranceParticlesCanvas } from './FragranceParticlesCanvas';

interface ScrollBottleDissectionProps {
  product: Product;
  /** 0 = sealed studio photograph (pixel-aligned), 1 = cap fully lifted & atomizer revealed. */
  openProgress: number;
  /** Optional lateral shift percentage (-18..18) for scroll storytelling choreography. */
  shiftXPercent?: number;
  /** Optional camera-like zoom multiplier (1..1.22). */
  zoom?: number;
  /** Show subtle seam/callouts overlay for the interactive Atelier view. */
  showAnnotations?: boolean;
  className?: string;
}

/**
 * Pure image-based bottle-opening animation using CSS clip-path masking on the
 * verified studio photograph, paired with the real macro gold atomizer study
 * and Canvas 2D mist particles. At openProgress === 0 the upper cap slice and
 * anchored bottle body slice are pixel-aligned with zero seam offset.
 */
export function ScrollBottleDissection({
  product,
  openProgress,
  shiftXPercent = 0,
  zoom = 1,
  showAnnotations = false,
  className = '',
}: ScrollBottleDissectionProps) {
  const clamped = Math.max(0, Math.min(1, openProgress));
  const eased = 1 - Math.pow(1 - clamped, 3);
  const split = product.capSplitPercent;
  const neckX = product.neckCenterPercent;

  // Vertical lift in percentage of frame height; zero at rest so seam aligns identically.
  const capLiftPercent = eased * -17.5;
  const capScale = 1 + eased * 0.03;
  const bodyScale = 1 + eased * 0.015;
  const atomizerOpacity = Math.max(0, Math.min(1, (clamped - 0.14) / 0.5));
  const glowOpacity = Math.max(0, Math.min(1, (clamped - 0.08) / 0.65));

  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden bg-[#080808] select-none ${className}`}
      style={{ perspective: '1200px' }}
    >
      {/* Subtle radial backlight responding to opening progress */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: 0.42 + glowOpacity * 0.48,
          background: `radial-gradient(circle at ${neckX}% ${split}%, ${product.accentHex}38 0%, ${product.environmentHex}55 46%, #080808 82%)`,
        }}
      />

      {/* Camera-like transform stage wrapping both aligned photographic slices */}
      <div
        className="relative h-full w-full will-change-transform"
        style={{
          transform: `translate3d(${shiftXPercent.toFixed(2)}%, 0, 0) scale(${zoom.toFixed(3)})`,
          transformOrigin: `${neckX}% ${split}%`,
        }}
      >
        {/* 1. Background fill behind lifted cap so no hard gap shows */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 36% 24% at ${neckX}% ${Math.max(12, split - 2)}%, ${product.accentHex}22 0%, #090908 70%)`,
            opacity: glowOpacity,
          }}
        />

        {/* 2. Anchored Bottle Body Slice (below capSplitPercent) */}
        <img
          src={product.imageUrl}
          alt={`${product.name} studio bottle`}
          referrerPolicy="no-referrer"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{
            clipPath: `inset(${split}% 0 0 0)`,
            transform: `scale(${bodyScale.toFixed(4)})`,
            transformOrigin: `${neckX}% ${split}%`,
          }}
        />

        {/* 3. Macro Gold Atomizer Reveal Layer emerging seamlessly from the collar neck */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 will-change-transform overflow-hidden"
          style={{
            left: `${neckX}%`,
            top: `${split - 5.8 + eased * 1.4}%`,
            width: '18%',
            height: '20%',
            opacity: atomizerOpacity,
            transform: `scale(${(0.84 + eased * 0.2).toFixed(3)})`,
            WebkitMaskImage:
              'radial-gradient(ellipse 46% 48% at 50% 42%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.68) 54%, rgba(0,0,0,0) 84%)',
            maskImage:
              'radial-gradient(ellipse 46% 48% at 50% 42%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.68) 54%, rgba(0,0,0,0) 84%)',
          }}
        >
          <img
            src={MACRO_ATOMIZER_IMAGE}
            alt="Brushed champagne gold micro-mist atomizer macro close-up"
            referrerPolicy="no-referrer"
            draggable={false}
            className="h-full w-full object-cover object-top"
          />
        </div>

        {/* 4. Soft champagne backlight mist right above collar when cap separates */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 h-10 -translate-y-1/2"
          style={{
            top: `${split - 1}%`,
            opacity: glowOpacity * 0.55,
            background: `radial-gradient(ellipse 14% 48% at ${neckX}% 50%, rgba(212,175,55,0.26), transparent 72%)`,
          }}
        />

        {/* 5. Detached Perfume Cap Slice (soft horizontal mask when lifted removes slate strip seam) */}
        <img
          src={product.imageUrl}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{
            clipPath: `inset(0 0 ${(100 - split).toFixed(2)}% 0)`,
            transform: `translate3d(0, ${capLiftPercent.toFixed(2)}%, 0) scale(${capScale.toFixed(4)})`,
            transformOrigin: `${neckX}% ${split}%`,
            WebkitMaskImage:
              clamped > 0.02
                ? `linear-gradient(90deg, rgba(0,0,0,0) ${Math.max(0, neckX - 24)}%, rgba(0,0,0,1) ${Math.max(0, neckX - 13)}%, rgba(0,0,0,1) ${Math.min(100, neckX + 13)}%, rgba(0,0,0,0) ${Math.min(100, neckX + 24)}%)`
                : 'none',
            maskImage:
              clamped > 0.02
                ? `linear-gradient(90deg, rgba(0,0,0,0) ${Math.max(0, neckX - 24)}%, rgba(0,0,0,1) ${Math.max(0, neckX - 13)}%, rgba(0,0,0,1) ${Math.min(100, neckX + 13)}%, rgba(0,0,0,0) ${Math.min(100, neckX + 24)}%)`
                : 'none',
          }}
        />

        {/* 6. Canvas 2D mist & champagne dust emerging from the revealed atomizer */}
        <div className="pointer-events-none absolute inset-0">
          <FragranceParticlesCanvas
            accentHex={product.accentHex}
            mistHex="#F5F1E8"
            count={28}
            burstIntensity={Math.max(0, (clamped - 0.16) / 0.84)}
            originX={neckX / 100}
            originY={Math.max(0.18, (split - 5.5) / 100)}
          />
        </div>

        {/* Optional subtle technical callout pins for Atelier mode */}
        {showAnnotations && (
          <div
            className="pointer-events-none absolute inset-0 text-[11px] font-mono text-[#F5F1E8]"
            style={{ opacity: Math.max(0, (clamped - 0.25) / 0.5) }}
          >
            <div
              className="absolute -translate-x-1/2 whitespace-nowrap bg-[#080808]/85 px-2.5 py-1 border aurayan-hairline-gold"
              style={{ left: `${Math.min(78, neckX + 24)}%`, top: `${Math.max(8, split - 19)}%` }}
            >
              <span>Magnetic Cap Layer</span>
            </div>
            <div
              className="absolute -translate-x-1/2 whitespace-nowrap bg-[#080808]/85 px-2.5 py-1 border aurayan-hairline"
              style={{ left: `${Math.max(18, neckX - 24)}%`, top: `${Math.max(14, split - 3)}%` }}
            >
              <span>Macro Atomizer Core</span>
            </div>
          </div>
        )}
      </div>

      {/* Subtle vignette framing */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 58%, rgba(8,8,8,0.62) 100%)',
        }}
      />
    </div>
  );
}
