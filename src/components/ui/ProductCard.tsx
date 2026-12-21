import { Link } from 'react-router-dom';
import { Eye, Heart } from 'lucide-react';
import type { Product } from '../../types/domain';
import { useAurayanStore } from '../../store/useAurayanStore';
import { formatMoney } from '../../utils/commerce';
import { ProductMedia } from './ProductMedia';

export function ProductCard({ product }: { product: Product }) {
  const addToCart = useAurayanStore((s) => s.addToCart);
  const toggleWishlist = useAurayanStore((s) => s.toggleWishlist);
  const isWishlisted = useAurayanStore((s) => s.wishlist.includes(product.id));

  const defaultVariant =
    product.variants.find((v) => v.isDefault) ?? product.variants[0];

  return (
    <article className="group flex flex-col bg-[#F5F1E8] text-[#101010] transition-transform duration-300 hover:-translate-y-1">
      <div className="product-image-stage relative aspect-[4/3] w-full overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <ProductMedia
            product={product}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F1E8]/90 text-[#101010] hover:text-[#8d7552] transition-colors cursor-pointer"
        >
          <Heart className="h-4 w-4" fill={isWishlisted ? '#D4AF37' : 'none'} stroke={isWishlisted ? '#D4AF37' : 'currentColor'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-[#8B8477]">
          <span>{product.collectionName}</span>
          <span className="mx-1.5" aria-hidden="true">·</span>
          <span>{product.family}</span>
        </p>

        <div className="mt-2 flex items-baseline justify-between gap-3">
          <Link to={`/product/${product.slug}`} className="font-display text-2xl leading-tight text-[#F5F1E8] hover:text-[#D4AF37] transition-colors">
            {product.name}
          </Link>
          {defaultVariant && (
          <span className="font-sans text-sm tabular-nums text-[#101010] shrink-0">
              {formatMoney(defaultVariant.priceCents)}
            </span>
          )}
        </div>

        <p className="mt-2 text-sm text-[#B5AEA0] line-clamp-2 flex-1">
          {product.subtitle}
        </p>

        <div className="mt-5 flex items-center gap-2 pt-4 border-t border-[#d6cebf]">
          <button
            type="button"
            disabled={!defaultVariant || defaultVariant.stockOnHand === 0}
            onClick={() => defaultVariant && addToCart(product, defaultVariant.id, 1)}
            className="flex-1 h-10 bg-[#101010] text-xs font-medium text-[#F5F1E8] hover:bg-[#243c32] disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
          >
            {defaultVariant && defaultVariant.stockOnHand > 0 ? `Add ${defaultVariant.volumeMl}ml` : 'Out of Stock'}
          </button>
          <Link
            to={`/atelier/${product.slug}`}
            aria-label={`Inspect ${product.name} in the Image Atelier`}
            className="inline-flex h-10 items-center justify-center gap-1.5 px-3.5 text-xs text-[#514a40] hover:text-[#101010] transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Atelier</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
