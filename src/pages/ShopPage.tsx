import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { DEMO_COLLECTIONS } from '../data/catalog';
import { useAurayanStore } from '../store/useAurayanStore';
import { ProductCard } from '../components/ui/ProductCard';

const FAMILIES = ['All', 'Woody', 'Oud', 'Amber', 'Green', 'Floral', 'Fresh'] as const;

export function ShopPage() {
  const products = useAurayanStore((s) => s.products);
  const [params, setParams] = useSearchParams();
  const initialCollection = params.get('collection') ?? 'all';

  const [query, setQuery] = useState('');
  const [collection, setCollection] = useState(initialCollection);
  const [family, setFamily] = useState<(typeof FAMILIES)[number]>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCollection = collection === 'all' || p.collectionSlug === collection;
      const matchesFamily = family === 'All' || p.family === family;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q) ||
        p.notes.some((n) => n.name.toLowerCase().includes(q));
      return matchesCollection && matchesFamily && matchesQuery;
    });

    const getBasePrice = (p: typeof products[number]) =>
      (p.variants.find((v) => v.isDefault) ?? p.variants[0])?.priceCents ?? 0;

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return getBasePrice(a) - getBasePrice(b);
      if (sortBy === 'price-desc') return getBasePrice(b) - getBasePrice(a);
      if (sortBy === 'rating') return b.ratingAvg - a.ratingAvg;
      return Number(b.isFeatured) - Number(a.isFeatured);
    });
  }, [products, query, collection, family, sortBy]);

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b aurayan-hairline pb-8">
        <p className="text-xs text-[#D4AF37]">Demonstration Catalog · {filtered.length} shown</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">The Fragrance Shop</h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#B5AEA0]">
          Explore all six AURAYAN compositions. Filter by olfactory family, collection, or ingredient note. All items represent demonstration assets until commercial launch.
        </p>
      </header>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5 bg-[#111110] p-1 border aurayan-hairline">
          {FAMILIES.map((fam) => (
            <button
              key={fam}
              type="button"
              onClick={() => setFamily(fam)}
              className={`h-9 px-3.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                family === fam
                  ? 'bg-[#D4AF37] text-[#080808]'
                  : 'text-[#B5AEA0] hover:text-[#F5F1E8]'
              }`}
            >
              {fam}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B8477]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search note or name..."
              aria-label="Search fragrances"
              className="h-10 w-full sm:w-56 border aurayan-hairline bg-[#111110] pl-9 pr-3 text-sm text-[#F5F1E8] placeholder:text-[#8B8477] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <select
            value={collection}
            aria-label="Filter by collection"
            onChange={(e) => {
              const v = e.target.value;
              setCollection(v);
              if (v === 'all') setParams({});
              else setParams({ collection: v });
            }}
            className="h-10 border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8] focus:border-[#D4AF37] focus:outline-none"
          >
            <option value="all">All Collections</option>
            {DEMO_COLLECTIONS.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>

          <select
            value={sortBy}
            aria-label="Sort products"
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-10 border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8] focus:border-[#D4AF37] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border aurayan-hairline bg-[#0E0E0D] py-20 text-center space-y-4">
          <p className="font-display text-2xl text-[#F5F1E8]">No fragrances match your filters</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCollection('all');
              setFamily('All');
              setParams({});
            }}
            className="border aurayan-hairline-gold px-5 py-2 text-xs text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
