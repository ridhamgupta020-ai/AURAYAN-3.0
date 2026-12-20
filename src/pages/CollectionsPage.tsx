import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DEMO_COLLECTIONS } from '../data/catalog';
import { useAurayanStore } from '../store/useAurayanStore';
import { ProductMedia } from '../components/ui/ProductMedia';

export function CollectionsPage() {
  const products = useAurayanStore((s) => s.products);

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-16">
      <header className="space-y-3 border-b aurayan-hairline pb-8">
        <p className="text-xs text-[#D4AF37]">Three Curated Chapters</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Collections</h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#B5AEA0]">
          Each collection carries its own lighting mood, vessel geometry, and olfactory temperature.
        </p>
      </header>

      <div className="space-y-16">
        {DEMO_COLLECTIONS.map((col, idx) => {
          const items = products.filter((p) => p.collectionSlug === col.slug);
          return (
            <section key={col.id} className="grid grid-cols-1 gap-10 lg:grid-cols-12 border-b aurayan-hairline pb-16">
              <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <p className="font-mono text-xs text-[#D4AF37] tabular-nums">0{idx + 1}</p>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#F5F1E8]">{col.name}</h2>
                  <p className="text-sm italic text-[#D4AF37]">{col.tagline}</p>
                  <p className="text-sm leading-relaxed text-[#B5AEA0]">{col.description}</p>
                </div>
                <Link
                  to={`/shop?collection=${col.slug}`}
                  className="inline-flex h-10 w-fit items-center gap-2 border aurayan-hairline-gold px-5 text-xs font-medium text-[#F5F1E8] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
                >
                  <span>Shop {col.name}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="lg:col-span-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    to={`/product/${item.slug}`}
                    className="group border aurayan-hairline bg-[#0E0E0D] overflow-hidden hover:border-[#D4AF37]/50 transition-colors"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <ProductMedia product={item} className="transition-transform duration-500 group-hover:scale-[1.03]" />
                    </div>
                    <div className="p-5 space-y-1">
                      <h3 className="font-display text-2xl text-[#F5F1E8]">{item.name}</h3>
                      <p className="text-xs text-[#B5AEA0]">{item.subtitle}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
