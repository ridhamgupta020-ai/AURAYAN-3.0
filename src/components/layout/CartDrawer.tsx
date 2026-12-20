import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useAurayanStore } from '../../store/useAurayanStore';
import { calculateTotals, formatMoney } from '../../utils/commerce';
import { DEMO_PRODUCTS } from '../../data/catalog';
import { ProductMedia } from '../ui/ProductMedia';

export function CartDrawer() {
  const open = useAurayanStore((s) => s.cartDrawerOpen);
  const setOpen = useAurayanStore((s) => s.setCartDrawerOpen);
  const cart = useAurayanStore((s) => s.cart);
  const products = useAurayanStore((s) => s.products);
  const updateQty = useAurayanStore((s) => s.updateCartQuantity);
  const remove = useAurayanStore((s) => s.removeFromCart);
  const settings = useAurayanStore((s) => s.settings);

  if (!open) return null;

  const totals = calculateTotals(
    cart,
    0,
    settings.freeShippingThresholdCents,
    settings.flatShippingCents,
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <button
        type="button"
        aria-label="Close shopping bag overlay"
        className="flex-1 cursor-default"
        onClick={() => setOpen(false)}
      />
      <aside className="flex h-full w-full max-w-md flex-col border-l aurayan-hairline bg-[#0E0E0D] text-[#F5F1E8]">
        <div className="flex items-center justify-between border-b aurayan-hairline px-6 py-5">
          <h2 className="font-display text-2xl">Shopping Bag</h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close bag"
            className="flex h-9 w-9 items-center justify-center text-[#B5AEA0] hover:text-[#F5F1E8] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-display text-2xl text-[#F5F1E8]">Your bag is empty</p>
              <p className="text-sm text-[#B5AEA0]">Explore the six demonstration extraits in the collection.</p>
              <Link
                to="/shop"
                onClick={() => setOpen(false)}
                className="inline-block border aurayan-hairline-gold px-6 py-2.5 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] transition-colors"
              >
                Explore Shop
              </Link>
            </div>
          ) : (
            cart.map((item) => {
              const prod = products.find((p) => p.id === item.productId) ?? DEMO_PRODUCTS[0];
              return (
                <div key={item.variantId} className="flex gap-4 border-b aurayan-hairline pb-5">
                  <div className="h-20 w-20 shrink-0 overflow-hidden bg-[#161513]">
                    <ProductMedia product={prod} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setOpen(false)}
                        className="font-display text-lg leading-tight hover:text-[#D4AF37] transition-colors truncate"
                      >
                        {item.productName}
                      </Link>
                      <button
                        type="button"
                        onClick={() => remove(item.variantId)}
                        aria-label={`Remove ${item.productName}`}
                        className="text-[#8B8477] hover:text-[#F5F1E8] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-[#B5AEA0]">{item.variantLabel} · {item.sku}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border aurayan-hairline">
                        <button
                          type="button"
                          onClick={() => updateQty(item.variantId, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.productName}`}
                          className="flex h-8 w-8 items-center justify-center text-[#B5AEA0] hover:text-[#F5F1E8] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-mono tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.variantId, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.productName}`}
                          className="flex h-8 w-8 items-center justify-center text-[#B5AEA0] hover:text-[#F5F1E8] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-mono text-sm tabular-nums text-[#F5F1E8]">
                        {formatMoney(item.unitPriceCents * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t aurayan-hairline bg-[#0B0B0A] px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#B5AEA0]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#F5F1E8]">{formatMoney(totals.subtotalCents)}</span>
              </div>
              <div className="flex justify-between text-[#B5AEA0]">
                <span>Delivery</span>
                <span className="font-mono tabular-nums text-[#F5F1E8]">
                  {totals.shippingCents === 0 ? 'Complimentary' : formatMoney(totals.shippingCents)}
                </span>
              </div>
              {totals.freeShippingRemainingCents > 0 && (
                <p className="text-xs text-[#D4AF37]">
                  Add {formatMoney(totals.freeShippingRemainingCents)} more for complimentary delivery.
                </p>
              )}
            </div>
            <p className="text-xs text-[#8B8477]">Payment method: Cash on Delivery (collected upon arrival).</p>
            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/cart"
                onClick={() => setOpen(false)}
                className="flex h-11 items-center justify-center border aurayan-hairline text-xs font-semibold text-[#F5F1E8] hover:border-[#D4AF37] transition-colors"
              >
                View Bag
              </Link>
              <Link
                to="/checkout"
                onClick={() => setOpen(false)}
                className="flex h-11 items-center justify-center bg-[#D4AF37] text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors"
              >
                Checkout (COD)
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
