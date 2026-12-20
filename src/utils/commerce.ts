import type { CartItem, Coupon } from '../types/domain';

export const FREE_SHIPPING_THRESHOLD_CENTS = 18000;
export const FLAT_SHIPPING_CENTS = 1500;

export function formatMoney(cents: number): string {
  const value = Math.max(0, cents) / 100;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function calculateSubtotalCents(items: Pick<CartItem, 'unitPriceCents' | 'quantity'>[]): number {
  return items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0);
}

export function evaluateCoupon(
  code: string,
  subtotalCents: number,
  coupons: Coupon[],
): { valid: boolean; discountCents: number; coupon?: Coupon; message: string } {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discountCents: 0, message: 'Enter a coupon code.' };
  }
  const match = coupons.find((c) => c.code.toUpperCase() === normalized && c.isActive);
  if (!match) {
    return { valid: false, discountCents: 0, message: 'Coupon code not found or inactive.' };
  }
  if (subtotalCents < match.minSubtotalCents) {
    return {
      valid: false,
      discountCents: 0,
      message: `Minimum order value for ${match.code} is ${formatMoney(match.minSubtotalCents)}.`,
    };
  }
  const discountCents =
    match.discountType === 'percentage'
      ? Math.floor((subtotalCents * match.discountValue) / 100)
      : Math.min(match.discountValue, subtotalCents);

  return {
    valid: true,
    discountCents,
    coupon: match,
    message: `${match.code} applied (${match.description}).`,
  };
}

export function calculateTotals(
  items: Pick<CartItem, 'unitPriceCents' | 'quantity'>[],
  couponDiscountCents = 0,
  freeShippingThresholdCents = FREE_SHIPPING_THRESHOLD_CENTS,
  flatShippingCents = FLAT_SHIPPING_CENTS,
): {
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  freeShippingRemainingCents: number;
} {
  const subtotalCents = calculateSubtotalCents(items);
  const discountCents = Math.min(Math.max(0, couponDiscountCents), subtotalCents);
  const net = subtotalCents - discountCents;
  const shippingCents = net === 0 || net >= freeShippingThresholdCents ? 0 : flatShippingCents;
  const totalCents = net + shippingCents;
  const freeShippingRemainingCents = Math.max(0, freeShippingThresholdCents - net);

  return {
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents,
    freeShippingRemainingCents,
  };
}
