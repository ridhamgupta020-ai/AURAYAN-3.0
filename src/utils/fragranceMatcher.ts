import type { Product } from '../types/domain';

export interface FinderPreferences {
  family: Product['family'] | 'Any';
  mood: string;
  season: string;
  intensity: 'Light' | 'Bold' | 'Extrait' | 'Any';
}

export interface FinderMatch {
  product: Product;
  score: number;
  reasons: string[];
}

export function matchFragrances(products: Product[], prefs: FinderPreferences): FinderMatch[] {
  return products
    .map((product) => {
      let score = 0;
      const reasons: string[] = [];

      if (prefs.family === 'Any' || product.family === prefs.family) {
        score += prefs.family === 'Any' ? 12 : 45;
        if (prefs.family !== 'Any') reasons.push(`${product.family} family match`);
      }
      if (prefs.mood && product.mood.includes(prefs.mood)) {
        score += 25;
        reasons.push(`Suited for ${prefs.mood.toLowerCase()} wear`);
      }
      if (prefs.season && product.season.includes(prefs.season)) {
        score += 20;
        reasons.push(`Balanced for ${prefs.season.toLowerCase()}`);
      }
      if (prefs.intensity === 'Any') {
        score += 5;
      } else if (
        (prefs.intensity === 'Extrait' && product.intensity === 'Extrait') ||
        (prefs.intensity === 'Bold' && (product.intensity === 'Bold' || product.intensity === 'Intense')) ||
        (prefs.intensity === 'Light' && product.intensity === 'Moderate')
      ) {
        score += 15;
        reasons.push(`${product.concentration.split('·')[0].trim()} strength`);
      }

      return {
        product,
        score,
        reasons: reasons.length > 0 ? reasons : ['Signature house composition'],
      };
    })
    .sort((a, b) => b.score - a.score || b.product.ratingAvg - a.product.ratingAvg);
}
