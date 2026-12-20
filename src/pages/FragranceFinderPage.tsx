import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAurayanStore } from '../store/useAurayanStore';
import { matchFragrances, type FinderPreferences } from '../utils/fragranceMatcher';
import { ProductMedia } from '../components/ui/ProductMedia';
import { formatMoney } from '../utils/commerce';

const FAMILIES: FinderPreferences['family'][] = ['Any', 'Woody', 'Oud', 'Amber', 'Green', 'Floral', 'Fresh'];
const MOODS = ['Evening', 'Ceremonial', 'Intimate', 'Minimal', 'Crisp', 'Daytime'];
const SEASONS = ['Autumn', 'Winter', 'Spring', 'Summer'];
const INTENSITIES: FinderPreferences['intensity'][] = ['Any', 'Extrait', 'Bold', 'Light'];

export function FragranceFinderPage() {
  const products = useAurayanStore((s) => s.products);
  const addToCart = useAurayanStore((s) => s.addToCart);

  const [prefs, setPrefs] = useState<FinderPreferences>({
    family: 'Oud',
    mood: 'Evening',
    season: 'Winter',
    intensity: 'Extrait',
  });
  const [showResults, setShowResults] = useState(true);

  const matches = matchFragrances(products, prefs);
  const topMatch = matches[0];

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-12">
      <header className="space-y-3 border-b aurayan-hairline pb-8">
        <p className="text-xs text-[#D4AF37]">Olfactory Consultation</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Fragrance Finder</h1>
        <p className="max-w-2xl text-sm sm:text-base text-[#B5AEA0]">
          Tune your preferred accord family, mood, season, and intensity to receive a tailored recommendation from the six demonstration extraits.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 border aurayan-hairline bg-[#0E0E0D] p-7 space-y-6">
          <div className="space-y-2.5">
            <p className="text-xs text-[#F5F1E8]">01. Olfactory Family</p>
            <div className="flex flex-wrap gap-2">
              {FAMILIES.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setPrefs((p) => ({ ...p, family: f }));
                    setShowResults(true);
                  }}
                  className={`h-9 px-3.5 text-xs border transition-colors cursor-pointer ${
                    prefs.family === f
                      ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808] font-semibold'
                      : 'aurayan-hairline text-[#B5AEA0] hover:text-[#F5F1E8]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs text-[#F5F1E8]">02. Atmosphere &amp; Mood</p>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setPrefs((p) => ({ ...p, mood: m }));
                    setShowResults(true);
                  }}
                  className={`h-9 px-3.5 text-xs border transition-colors cursor-pointer ${
                    prefs.mood === m
                      ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808] font-semibold'
                      : 'aurayan-hairline text-[#B5AEA0] hover:text-[#F5F1E8]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs text-[#F5F1E8]">03. Season</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SEASONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setPrefs((p) => ({ ...p, season: s }));
                    setShowResults(true);
                  }}
                  className={`h-9 text-xs border transition-colors cursor-pointer ${
                    prefs.season === s
                      ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808] font-semibold'
                      : 'aurayan-hairline text-[#B5AEA0] hover:text-[#F5F1E8]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs text-[#F5F1E8]">04. Preferred Strength</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {INTENSITIES.map((i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setPrefs((p) => ({ ...p, intensity: i }));
                    setShowResults(true);
                  }}
                  className={`h-9 text-xs border transition-colors cursor-pointer ${
                    prefs.intensity === i
                      ? 'aurayan-hairline-gold bg-[#D4AF37] text-[#080808] font-semibold'
                      : 'aurayan-hairline text-[#B5AEA0] hover:text-[#F5F1E8]'
                  }`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          {showResults && topMatch && (
            <div className="border aurayan-hairline-gold bg-[#11110F] overflow-hidden grid grid-cols-1 md:grid-cols-12">
              <div className="md:col-span-5 aspect-[4/3] md:aspect-auto">
                <ProductMedia product={topMatch.product} />
              </div>
              <div className="md:col-span-7 p-7 flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <p className="text-xs text-[#D4AF37]">Recommended Signature · {topMatch.product.collectionName}</p>
                  <h2 className="font-display text-3xl sm:text-4xl text-[#F5F1E8]">{topMatch.product.name}</h2>
                  <p className="text-sm text-[#B5AEA0]">{topMatch.product.description}</p>
                  <p className="text-xs text-[#8B8477]">Matched for: {topMatch.reasons.join(' · ')}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const v = topMatch.product.variants.find((x) => x.isDefault) ?? topMatch.product.variants[0];
                      if (v) addToCart(topMatch.product, v.id, 1);
                    }}
                    className="h-10 bg-[#D4AF37] px-5 text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors cursor-pointer"
                  >
                    Add to Bag · {formatMoney((topMatch.product.variants.find((x) => x.isDefault) ?? topMatch.product.variants[0]).priceCents)}
                  </button>
                  <Link
                    to={`/atelier/${topMatch.product.slug}`}
                    className="h-10 inline-flex items-center border aurayan-hairline px-5 text-xs text-[#F5F1E8] hover:border-[#D4AF37]"
                  >
                    Inspect in Atelier
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="font-display text-2xl text-[#F5F1E8]">Alternate Pairings</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {matches.slice(1, 5).map(({ product, reasons }) => (
                <Link
                  key={product.id}
                  to={`/product/${product.slug}`}
                  className="border aurayan-hairline bg-[#0E0E0D] p-5 hover:border-[#D4AF37]/50 transition-colors space-y-1.5"
                >
                  <p className="text-xs text-[#D4AF37]">{product.family} · {product.concentration.split('·')[0].trim()}</p>
                  <p className="font-display text-2xl text-[#F5F1E8]">{product.name}</p>
                  <p className="text-xs text-[#B5AEA0]">{reasons.join(' · ')}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
