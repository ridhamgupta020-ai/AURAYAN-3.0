import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSubtotalCents, calculateTotals, evaluateCoupon } from './commerce';
import { DEMO_COUPONS } from '../data/catalog';

test('calculateSubtotalCents sums line items accurately', () => {
  const subtotal = calculateSubtotalCents([
    { unitPriceCents: 31000, quantity: 2 },
    { unitPriceCents: 18500, quantity: 1 },
  ]);
  assert.equal(subtotal, 80500);
});

test('evaluateCoupon enforces minimum threshold and percentage math', () => {
  const rejected = evaluateCoupon('AURAYAN10', 10000, DEMO_COUPONS);
  assert.equal(rejected.valid, false);
  assert.equal(rejected.discountCents, 0);

  const accepted = evaluateCoupon('aurayan10', 30000, DEMO_COUPONS);
  assert.equal(accepted.valid, true);
  assert.equal(accepted.discountCents, 3000);
});

test('calculateTotals grants free shipping above threshold after discount', () => {
  const under = calculateTotals([{ unitPriceCents: 16000, quantity: 1 }], 0);
  assert.equal(under.shippingCents, 1500);
  assert.equal(under.totalCents, 17500);

  const over = calculateTotals([{ unitPriceCents: 31000, quantity: 1 }], 3100);
  assert.equal(over.shippingCents, 0);
  assert.equal(over.totalCents, 27900);
});
