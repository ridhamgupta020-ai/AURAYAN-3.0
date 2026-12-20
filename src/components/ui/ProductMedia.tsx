import { useState } from 'react';
import type { Product } from '../../types/domain';

interface ProductMediaProps {
  product: Product;
  className?: string;
}

/**
 * Renders verified local studio photography for all six fragrances with
 * async decoding and a clean fallback container if an asset fails to load.
 */
export function ProductMedia({ product, className = '' }: ProductMediaProps) {
  const [failed, setFailed] = useState(false);

  if (product.imageUrl && !failed) {
    return (
      <img
        src={product.imageUrl}
        alt={`${product.name} — ${product.subtitle}`}
        referrerPolicy="no-referrer"
        decoding="async"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${className}`}
        loading="lazy"
      />
    );
  }

  // Bespoke architectural vector flacon composition (Midnight / fallback)
  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 42%, ${product.liquidHex}44 0%, ${product.environmentHex} 68%, #080808 100%)`,
      }}
      role="img"
      aria-label={`${product.name} architectural flacon illustration`}
    >
      <div
        className="absolute inset-x-0 bottom-0 h-1/3"
        style={{ background: 'linear-gradient(to top, rgba(8,8,8,0.92), transparent)' }}
      />
      <svg
        viewBox="0 0 280 320"
        className="relative w-3/5 max-w-[220px] h-auto drop-shadow-[0_24px_40px_rgba(0,0,0,0.85)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`cap-${product.slug}`} x1="112" y1="36" x2="168" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F0E3B4" />
            <stop offset="50%" stopColor={product.capHex} />
            <stop offset="100%" stopColor="#6D5822" />
          </linearGradient>
          <linearGradient id={`glass-${product.slug}`} x1="88" y1="118" x2="192" y2="274" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={product.bottleHex} stopOpacity="0.98" />
            <stop offset="50%" stopColor={product.liquidHex} stopOpacity="0.82" />
            <stop offset="100%" stopColor="#090b10" stopOpacity="0.98" />
          </linearGradient>
        </defs>
        <ellipse cx="140" cy="286" rx="74" ry="12" fill="rgba(0,0,0,0.68)" />
        {/* Tapered spire cap */}
        <path d="M122 38H158L165 100H115L122 38Z" fill={`url(#cap-${product.slug})`} />
        <rect x="112" y="100" width="56" height="14" rx="2" fill="#23201b" />
        {/* Monolith glass body */}
        <path
          d="M98 118C108 114 172 114 182 118C194 124 196 156 196 200C196 248 190 274 178 278H102C90 274 84 248 84 200C84 156 86 124 98 118Z"
          fill={`url(#glass-${product.slug})`}
          stroke={product.accentHex}
          strokeOpacity="0.38"
          strokeWidth="1.2"
        />
        {/* Glass specular edge */}
        <path d="M98 134C95 162 95 224 98 258" stroke="#F5F1E8" strokeOpacity="0.26" strokeWidth="2.5" strokeLinecap="round" />
        {/* Engraved plaque */}
        <rect x="108" y="156" width="64" height="84" fill="#0B0B0C" stroke={product.accentHex} strokeOpacity="0.58" strokeWidth="0.9" />
        <text x="140" y="184" textAnchor="middle" fill={product.accentHex} fontFamily="Georgia, serif" fontSize="9.5" letterSpacing="2">
          AURAYAN
        </text>
        <line x1="120" y1="194" x2="160" y2="194" stroke={product.accentHex} strokeOpacity="0.4" strokeWidth="0.7" />
        <text x="140" y="212" textAnchor="middle" fill="#F5F1E8" fontFamily="Georgia, serif" fontSize="8.5" letterSpacing="1.6">
          {product.name.replace(/^AURAYAN\s+/i, '')}
        </text>
        <text x="140" y="229" textAnchor="middle" fill="#9E988C" fontFamily="monospace" fontSize="5.5">
          100 ML · EXTRAIT
        </text>
      </svg>
    </div>
  );
}
