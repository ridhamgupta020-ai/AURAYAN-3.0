import type { Product } from '../../types/domain';

interface ScrollBottleDissectionProps {
  product: Product;
  openProgress: number;
  shiftXPercent?: number;
  zoom?: number;
  showAnnotations?: boolean;
  className?: string;
}

/** Full photographic bottle reveal. Uses one uninterrupted image to avoid visible slice seams. */
export function ScrollBottleDissection({ product, openProgress, shiftXPercent = 0, zoom = 1, className = '' }: ScrollBottleDissectionProps) {
  const progress = Math.max(0, Math.min(1, openProgress));
  return (
    <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-sm select-none ${className}`} style={{ background: `radial-gradient(ellipse at 50% 52%, ${product.accentHex}38, ${product.environmentHex} 62%, #101010)` }}>
      <div className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(ellipse at 50% 70%, ${product.accentHex}45, transparent 54%)`, opacity: .25 + progress * .5 }} />
      <img src={product.imageUrl} alt={`${product.name} fragrance bottle`} loading="lazy" decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ transform: `translateX(${shiftXPercent * .12}%) scale(${zoom})`, transition: 'transform 120ms linear' }} />
      <div aria-hidden="true" className="absolute inset-0" style={{ background: `linear-gradient(0deg, ${product.environmentHex}66, transparent 48%)` }} />
    </div>
  );
}
