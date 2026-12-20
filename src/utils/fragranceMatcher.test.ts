import test from 'node:test';
import assert from 'node:assert/strict';
import { DEMO_PRODUCTS } from '../data/catalog';
import { matchFragrances } from './fragranceMatcher';

test('fragrance matcher prioritizes exact family and mood matches', () => {
  const results = matchFragrances(DEMO_PRODUCTS, {
    family: 'Oud',
    mood: 'Ceremonial',
    season: 'Winter',
    intensity: 'Extrait',
  });
  assert.equal(results[0]?.product.slug, 'aurayan-oud-royale');
  assert.ok(results[0].score > results[results.length - 1].score);
});
