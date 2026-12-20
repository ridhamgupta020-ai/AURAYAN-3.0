import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useAurayanStore } from '../store/useAurayanStore';
import { calculateTotals, evaluateCoupon, formatMoney } from '../utils/commerce';
import {
  FULFILLMENT_PIPELINE,
  canCustomerCancel,
  canCustomerRequestReturn,
  formatFulfillmentStatus,
  formatPaymentStatus,
} from '../utils/orderLifecycle';
import { checkoutAddressSchema } from '../utils/validation';
import { ProductCard } from '../components/ui/ProductCard';
import { ProductMedia } from '../components/ui/ProductMedia';

export function CartPage() {
  const cart = useAurayanStore((s) => s.cart);
  const products = useAurayanStore((s) => s.products);
  const coupons = useAurayanStore((s) => s.coupons);
  const appliedCouponCode = useAurayanStore((s) => s.appliedCouponCode);
  const applyCoupon = useAurayanStore((s) => s.applyCoupon);
  const clearCoupon = useAurayanStore((s) => s.clearCoupon);
  const updateQty = useAurayanStore((s) => s.updateCartQuantity);
  const remove = useAurayanStore((s) => s.removeFromCart);
  const settings = useAurayanStore((s) => s.settings);

  const [codeInput, setCodeInput] = useState(appliedCouponCode ?? '');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
  const couponEval = appliedCouponCode ? evaluateCoupon(appliedCouponCode, subtotal, coupons) : null;
  const totals = calculateTotals(
    cart,
    couponEval?.valid ? couponEval.discountCents : 0,
    settings.freeShippingThresholdCents,
    settings.flatShippingCents,
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <header className="space-y-2 border-b aurayan-hairline pb-6">
        <p className="text-xs text-[#D4AF37]">Cash on Delivery</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Shopping Bag</h1>
      </header>

      {cart.length === 0 ? (
        <div className="border aurayan-hairline bg-[#0E0E0D] py-20 text-center space-y-4">
          <p className="font-display text-3xl text-[#F5F1E8]">Your bag is currently empty</p>
          <Link to="/shop" className="inline-flex h-11 items-center bg-[#D4AF37] px-7 text-xs font-semibold text-[#080808] hover:bg-[#E2C567]">
            Browse Fragrances
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 divide-y divide-white/10 border-y aurayan-hairline">
            {cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId) ?? products[0];
              return (
                <div key={item.variantId} className="flex gap-5 py-6 items-center">
                  <div className="h-24 w-24 shrink-0 overflow-hidden bg-[#141312]">
                    <ProductMedia product={prod} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.slug}`} className="font-display text-2xl text-[#F5F1E8] hover:text-[#D4AF37]">
                      {item.productName}
                    </Link>
                    <p className="text-xs text-[#B5AEA0]">{item.variantLabel} · {item.sku}</p>
                    <p className="mt-1 font-mono text-xs tabular-nums text-[#8B8477]">Unit: {formatMoney(item.unitPriceCents)}</p>
                  </div>
                  <div className="inline-flex items-center border aurayan-hairline">
                    <button type="button" onClick={() => updateQty(item.variantId, item.quantity - 1)} aria-label="Decrease quantity" className="h-9 w-9 flex items-center justify-center text-[#B5AEA0] hover:text-[#F5F1E8] cursor-pointer"><Minus className="h-3.5 w-3.5" /></button>
                    <span className="w-8 text-center font-mono text-xs tabular-nums">{item.quantity}</span>
                    <button type="button" onClick={() => updateQty(item.variantId, item.quantity + 1)} aria-label="Increase quantity" className="h-9 w-9 flex items-center justify-center text-[#B5AEA0] hover:text-[#F5F1E8] cursor-pointer"><Plus className="h-3.5 w-3.5" /></button>
                  </div>
                  <div className="text-right space-y-1 shrink-0">
                    <p className="font-mono text-sm tabular-nums text-[#F5F1E8]">{formatMoney(item.unitPriceCents * item.quantity)}</p>
                    <button type="button" onClick={() => remove(item.variantId)} aria-label={`Remove ${item.productName}`} className="text-xs text-[#8B8477] hover:text-[#e37d8e] inline-flex items-center gap-1 cursor-pointer">
                      <Trash2 className="h-3 w-3" /> Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 border aurayan-hairline bg-[#0E0E0D] p-7 space-y-5">
            <h2 className="font-display text-2xl text-[#F5F1E8]">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#B5AEA0]"><span>Subtotal</span><span className="font-mono tabular-nums text-[#F5F1E8]">{formatMoney(totals.subtotalCents)}</span></div>
              {totals.discountCents > 0 && (
                <div className="flex justify-between text-[#D4AF37]"><span>Discount ({appliedCouponCode})</span><span className="font-mono tabular-nums">-{formatMoney(totals.discountCents)}</span></div>
              )}
              <div className="flex justify-between text-[#B5AEA0]"><span>Delivery</span><span className="font-mono tabular-nums text-[#F5F1E8]">{totals.shippingCents === 0 ? 'Complimentary' : formatMoney(totals.shippingCents)}</span></div>
              <div className="flex justify-between border-t aurayan-hairline pt-3 text-base font-medium text-[#F5F1E8]"><span>Total (COD)</span><span className="font-mono tabular-nums">{formatMoney(totals.totalCents)}</span></div>
            </div>

            <div className="space-y-2 pt-2 border-t aurayan-hairline">
              <label htmlFor="cart-coupon" className="block text-xs text-[#B5AEA0]">Coupon code (try AURAYAN10 or ATELIER25)</label>
              <div className="flex">
                <input
                  id="cart-coupon"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="AURAYAN10"
                  className="h-10 flex-1 border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = applyCoupon(codeInput);
                    setCouponMsg(res.message);
                  }}
                  className="h-10 border border-l-0 aurayan-hairline px-4 text-xs text-[#F5F1E8] hover:border-[#D4AF37] cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {appliedCouponCode && (
                <button type="button" onClick={clearCoupon} className="text-[11px] text-[#8B8477] hover:text-[#F5F1E8] cursor-pointer">
                  Remove {appliedCouponCode}
                </button>
              )}
              {couponMsg && <p className="text-xs text-[#D4AF37]">{couponMsg}</p>}
            </div>

            <Link to="/checkout" className="flex h-12 w-full items-center justify-center bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors">
              Proceed to Cash on Delivery Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export function WishlistPage() {
  const products = useAurayanStore((s) => s.products);
  const wishlist = useAurayanStore((s) => s.wishlist);
  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <header className="space-y-2 border-b aurayan-hairline pb-6">
        <p className="text-xs text-[#D4AF37]">Saved Editions · {items.length}</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Wishlist</h1>
      </header>
      {items.length === 0 ? (
        <div className="border aurayan-hairline bg-[#0E0E0D] py-20 text-center space-y-4">
          <p className="font-display text-2xl text-[#F5F1E8]">No saved fragrances yet</p>
          <Link to="/shop" className="inline-block border aurayan-hairline-gold px-6 py-2.5 text-xs text-[#D4AF37]">Explore Collection</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const cart = useAurayanStore((s) => s.cart);
  const coupons = useAurayanStore((s) => s.coupons);
  const appliedCouponCode = useAurayanStore((s) => s.appliedCouponCode);
  const addresses = useAurayanStore((s) => s.addresses);
  const settings = useAurayanStore((s) => s.settings);
  const placeCodOrder = useAurayanStore((s) => s.placeCodOrder);

  const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
  const idempotencyKey = useMemo(() => `idem-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, []);

  const [form, setForm] = useState({
    label: defaultAddr?.label ?? 'Home',
    recipientName: defaultAddr?.recipientName ?? '',
    phone: defaultAddr?.phone ?? '',
    line1: defaultAddr?.line1 ?? '',
    line2: defaultAddr?.line2 ?? '',
    city: defaultAddr?.city ?? '',
    state: defaultAddr?.state ?? '',
    postalCode: defaultAddr?.postalCode ?? '',
    country: defaultAddr?.country ?? 'United States',
    customerNote: '',
  });
  const [error, setError] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
  const couponEval = appliedCouponCode ? evaluateCoupon(appliedCouponCode, subtotal, coupons) : null;
  const totals = calculateTotals(
    cart,
    couponEval?.valid ? couponEval.discountCents : 0,
    settings.freeShippingThresholdCents,
    settings.flatShippingCents,
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = checkoutAddressSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please review the delivery address fields.');
      return;
    }
    setError(null);
    const result = placeCodOrder({
      idempotencyKey,
      shippingAddress: { ...parsed.data, label: form.label },
      customerNote: form.customerNote,
    });
    if (!result.ok || !result.order) {
      setError(result.message);
      return;
    }
    navigate(`/order-confirmation/${result.order.orderNumber}`);
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center space-y-4">
        <h1 className="font-display text-4xl text-[#F5F1E8]">Your bag is empty</h1>
        <p className="text-sm text-[#B5AEA0]">Add a fragrance before proceeding to Cash on Delivery checkout.</p>
        <Link to="/shop" className="inline-flex h-11 items-center bg-[#D4AF37] px-6 text-xs font-semibold text-[#080808]">Return to Shop</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <header className="space-y-2 border-b aurayan-hairline pb-6">
        <p className="text-xs text-[#D4AF37]">Step 1 of 1 · Cash on Delivery Only</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Checkout</h1>
      </header>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-7 border aurayan-hairline bg-[#0E0E0D] p-7 sm:p-9 space-y-5">
          <h2 className="font-display text-2xl text-[#F5F1E8]">Delivery Details</h2>
          {error && <p className="border border-[#8f3344] bg-[#2a1016] px-4 py-2.5 text-xs text-[#F5F1E8]">{error}</p>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-name" className="block text-xs text-[#B5AEA0] mb-1.5">Recipient full name</label>
              <input id="co-name" required value={form.recipientName} onChange={(e) => setForm({ ...form, recipientName: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
            </div>
            <div>
              <label htmlFor="co-phone" className="block text-xs text-[#B5AEA0] mb-1.5">Phone number</label>
              <input id="co-phone" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
            </div>
          </div>

          <div>
            <label htmlFor="co-line1" className="block text-xs text-[#B5AEA0] mb-1.5">Street address</label>
            <input id="co-line1" required value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
          </div>
          <div>
            <label htmlFor="co-line2" className="block text-xs text-[#B5AEA0] mb-1.5">Apartment / Suite (optional)</label>
            <input id="co-line2" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="co-city" className="block text-xs text-[#B5AEA0] mb-1.5">City</label>
              <input id="co-city" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
            </div>
            <div>
              <label htmlFor="co-state" className="block text-xs text-[#B5AEA0] mb-1.5">State / Region</label>
              <input id="co-state" required value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
            </div>
            <div>
              <label htmlFor="co-zip" className="block text-xs text-[#B5AEA0] mb-1.5">Postal code</label>
              <input id="co-zip" required value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
            </div>
          </div>

          <div>
            <label htmlFor="co-note" className="block text-xs text-[#B5AEA0] mb-1.5">Delivery instructions (optional)</label>
            <textarea id="co-note" rows={3} value={form.customerNote} onChange={(e) => setForm({ ...form, customerNote: e.target.value })} className="w-full border aurayan-hairline bg-[#111110] p-3 text-sm text-[#F5F1E8]" />
          </div>

          <div className="border aurayan-hairline-gold bg-[#14120c] p-4 space-y-1 text-xs">
            <p className="font-semibold text-[#D4AF37]">Payment Method: Cash on Delivery</p>
            <p className="text-[#B5AEA0]">
              No online payment gateway is used. Your order is recorded with Payment Status: Unpaid until cash is collected on physical delivery.
            </p>
          </div>
        </div>

        <aside className="lg:col-span-5 border aurayan-hairline bg-[#0E0E0D] p-7 space-y-5">
          <h2 className="font-display text-2xl text-[#F5F1E8]">Review Order</h2>
          <ul className="divide-y divide-white/10 text-sm">
            {cart.map((item) => (
              <li key={item.variantId} className="flex justify-between py-3 gap-3">
                <div>
                  <p className="text-[#F5F1E8]">{item.productName}</p>
                  <p className="text-xs text-[#8B8477]">{item.variantLabel} × {item.quantity}</p>
                </div>
                <span className="font-mono tabular-nums text-[#F5F1E8]">{formatMoney(item.unitPriceCents * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t aurayan-hairline pt-4 text-sm">
            <div className="flex justify-between text-[#B5AEA0]"><span>Subtotal</span><span className="font-mono tabular-nums">{formatMoney(totals.subtotalCents)}</span></div>
            {totals.discountCents > 0 && (
              <div className="flex justify-between text-[#D4AF37]"><span>Discount</span><span className="font-mono tabular-nums">-{formatMoney(totals.discountCents)}</span></div>
            )}
            <div className="flex justify-between text-[#B5AEA0]"><span>Shipping</span><span className="font-mono tabular-nums">{totals.shippingCents === 0 ? 'Complimentary' : formatMoney(totals.shippingCents)}</span></div>
            <div className="flex justify-between border-t aurayan-hairline pt-3 text-base font-medium text-[#F5F1E8]"><span>Amount Due on Delivery</span><span className="font-mono tabular-nums">{formatMoney(totals.totalCents)}</span></div>
          </div>
          <button type="submit" className="h-12 w-full bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors cursor-pointer">
            Confirm Order (Cash on Delivery)
          </button>
        </aside>
      </form>
    </div>
  );
}

export function OrderConfirmationPage() {
  const { orderNumber } = useParams();
  const orders = useAurayanStore((s) => s.orders);
  const order = orders.find((o) => o.orderNumber === orderNumber) ?? orders[0];

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center space-y-4">
        <h1 className="font-display text-4xl text-[#F5F1E8]">Order Not Found</h1>
        <Link to="/shop" className="text-xs text-[#D4AF37]">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8 py-16 space-y-8">
      <div className="border aurayan-hairline-gold bg-[#0E0E0D] p-8 sm:p-10 space-y-5">
        <p className="text-xs text-[#D4AF37]">Order Received · Cash on Delivery</p>
        <h1 className="font-display text-4xl text-[#F5F1E8]">Order {order.orderNumber}</h1>
        <p className="text-sm text-[#B5AEA0]">
          Fulfillment Status: <strong className="text-[#F5F1E8]">{formatFulfillmentStatus(order.fulfillmentStatus)}</strong> · Payment Status: <strong className="text-[#D4AF37]">{formatPaymentStatus(order.paymentStatus)}</strong>
        </p>

        <div className="border-t aurayan-hairline pt-5 space-y-2 text-sm">
          {order.items.map((item) => (
            <div key={item.variantId} className="flex justify-between">
              <span className="text-[#B5AEA0]">{item.productName} ({item.variantLabel}) × {item.quantity}</span>
              <span className="font-mono tabular-nums text-[#F5F1E8]">{formatMoney(item.lineTotalCents)}</span>
            </div>
          ))}
          <div className="flex justify-between border-t aurayan-hairline pt-3 font-medium text-[#F5F1E8]">
            <span>Amount Due on Delivery</span>
            <span className="font-mono tabular-nums">{formatMoney(order.totalCents)}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link to={`/track-order?order=${order.orderNumber}`} className="h-10 inline-flex items-center bg-[#D4AF37] px-5 text-xs font-semibold text-[#080808]">
            Track Order
          </Link>
          <Link to="/account" className="h-10 inline-flex items-center border aurayan-hairline px-5 text-xs text-[#F5F1E8] hover:border-[#D4AF37]">
            View in Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

export function TrackOrderPage() {
  const orders = useAurayanStore((s) => s.orders);
  const cancelOrder = useAurayanStore((s) => s.customerCancelOrder);
  const requestReturn = useAurayanStore((s) => s.customerRequestReturn);
  const params = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(params.get('order') ?? orders[0]?.orderNumber ?? '');
  const [reason, setReason] = useState('');

  const order = orders.find((o) => o.orderNumber.toUpperCase() === search.trim().toUpperCase());
  const currentIdx = order ? FULFILLMENT_PIPELINE.indexOf(order.fulfillmentStatus) : -1;

  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b aurayan-hairline pb-8">
        <p className="text-xs text-[#D4AF37]">Order Status &amp; Lifecycle</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Track Order</h1>
        <div className="flex gap-2 pt-2 max-w-md">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. AUR-2026-84F2C1"
            aria-label="Order number"
            className="h-11 flex-1 border aurayan-hairline bg-[#111110] px-3.5 text-sm font-mono text-[#F5F1E8]"
          />
        </div>
      </header>

      {!order ? (
        <p className="text-sm text-[#B5AEA0]">No order found with reference “{search}”. Sample order: AUR-2026-84F2C1.</p>
      ) : (
        <div className="border aurayan-hairline bg-[#0E0E0D] p-7 sm:p-9 space-y-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b aurayan-hairline pb-5">
            <div>
              <p className="font-mono text-lg text-[#F5F1E8]">{order.orderNumber}</p>
              <p className="text-xs text-[#B5AEA0] mt-1">
                Fulfillment: {formatFulfillmentStatus(order.fulfillmentStatus)} · Payment: {formatPaymentStatus(order.paymentStatus)}
              </p>
            </div>
            <p className="font-mono text-lg tabular-nums text-[#D4AF37]">{formatMoney(order.totalCents)}</p>
          </div>

          {/* Pipeline Progress */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-7">
            {FULFILLMENT_PIPELINE.map((stage, idx) => {
              const reached = currentIdx >= idx;
              return (
                <div key={stage} className={`border-t-2 pt-2 text-[11px] ${reached ? 'border-[#D4AF37] text-[#F5F1E8]' : 'border-white/15 text-[#8B8477]'}`}>
                  {formatFulfillmentStatus(stage)}
                </div>
              );
            })}
          </div>

          {order.carrierName || order.trackingReference ? (
            <p className="text-xs text-[#B5AEA0]">
              Carrier: {order.carrierName || 'Assigned'} · Tracking: {order.trackingReference || 'Pending dispatch scan'}
            </p>
          ) : (
            <p className="text-xs text-[#8B8477]">
              Courier tracking details will appear here once actually dispatched (no placeholder tracking generated).
            </p>
          )}

          {/* Timeline */}
          <div className="space-y-3 border-t aurayan-hairline pt-6">
            <h2 className="font-display text-2xl text-[#F5F1E8]">Status History</h2>
            {order.history.map((ev, i) => (
              <div key={i} className="flex justify-between gap-4 text-xs border-b aurayan-hairline pb-2.5">
                <div>
                  <span className="text-[#D4AF37] font-medium">{formatFulfillmentStatus(ev.status)}</span>
                  <span className="mx-2 text-[#8B8477]">·</span>
                  <span className="text-[#B5AEA0]">{ev.note}</span>
                </div>
                <span className="font-mono text-[#8B8477] shrink-0">{ev.timestamp.slice(0, 10)}</span>
              </div>
            ))}
          </div>

          {(canCustomerCancel(order.fulfillmentStatus) || canCustomerRequestReturn(order.fulfillmentStatus)) && (
            <div className="border-t aurayan-hairline pt-6 space-y-3">
              <label htmlFor="track-reason" className="block text-xs text-[#B5AEA0]">
                {canCustomerCancel(order.fulfillmentStatus) ? 'Cancel order prior to dispatch (reason required)' : 'Request return for delivered order'}
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input id="track-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Provide brief reason..." className="h-10 flex-1 border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]" />
                <button
                  type="button"
                  onClick={() => {
                    if (reason.trim().length < 4) return;
                    if (canCustomerCancel(order.fulfillmentStatus)) cancelOrder(order.id, reason);
                    else requestReturn(order.id, reason);
                    setReason('');
                  }}
                  className="h-10 border aurayan-hairline-gold px-5 text-xs text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] cursor-pointer"
                >
                  {canCustomerCancel(order.fulfillmentStatus) ? 'Cancel Order' : 'Request Return'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
