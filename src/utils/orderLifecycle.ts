import type { FulfillmentStatus, PaymentStatus } from '../types/domain';

export const FULFILLMENT_PIPELINE: FulfillmentStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'packed',
  'shipped',
  'out_for_delivery',
  'delivered',
];

const TRANSITIONS: Record<FulfillmentStatus, FulfillmentStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['out_for_delivery'],
  out_for_delivery: ['delivered'],
  delivered: ['return_requested'],
  cancelled: [],
  return_requested: ['returned'],
  returned: [],
};

export function canTransitionStatus(from: FulfillmentStatus, to: FulfillmentStatus): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

export function getNextAllowedStatuses(from: FulfillmentStatus): FulfillmentStatus[] {
  return TRANSITIONS[from] ?? [];
}

export function canCustomerCancel(status: FulfillmentStatus): boolean {
  return status === 'pending' || status === 'confirmed' || status === 'processing' || status === 'packed';
}

export function canCustomerRequestReturn(status: FulfillmentStatus): boolean {
  return status === 'delivered';
}

export function formatFulfillmentStatus(status: FulfillmentStatus): string {
  const labels: Record<FulfillmentStatus, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    processing: 'Processing',
    packed: 'Packed',
    shipped: 'Shipped',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
    return_requested: 'Return Requested',
    returned: 'Returned',
  };
  return labels[status] ?? status;
}

export function formatPaymentStatus(status: PaymentStatus): string {
  const labels: Record<PaymentStatus, string> = {
    unpaid: 'Unpaid (Cash on Delivery)',
    pending_collection: 'Pending Collection',
    collected: 'Collected on Delivery',
    refunded: 'Refunded',
  };
  return labels[status] ?? status;
}
