import test from 'node:test';
import assert from 'node:assert/strict';
import { canCustomerCancel, canTransitionStatus, formatPaymentStatus } from './orderLifecycle';

test('order lifecycle follows strict sequential fulfillment transitions', () => {
  assert.equal(canTransitionStatus('pending', 'confirmed'), true);
  assert.equal(canTransitionStatus('pending', 'delivered'), false);
  assert.equal(canTransitionStatus('shipped', 'out_for_delivery'), true);
  assert.equal(canTransitionStatus('shipped', 'cancelled'), false);
  assert.equal(canTransitionStatus('delivered', 'return_requested'), true);
});

test('customers may cancel only prior to dispatch', () => {
  assert.equal(canCustomerCancel('pending'), true);
  assert.equal(canCustomerCancel('packed'), true);
  assert.equal(canCustomerCancel('shipped'), false);
  assert.equal(canCustomerCancel('delivered'), false);
});

test('COD payment status remains distinct from fulfillment status', () => {
  assert.match(formatPaymentStatus('unpaid'), /Unpaid/i);
  assert.match(formatPaymentStatus('collected'), /Collected/i);
});
