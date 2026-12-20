import { useState } from 'react';
import { useAurayanStore } from '../store/useAurayanStore';
import { formatMoney } from '../utils/commerce';
import {
  formatFulfillmentStatus,
  formatPaymentStatus,
  getNextAllowedStatuses,
} from '../utils/orderLifecycle';
import type { PaymentStatus } from '../types/domain';
import { ProductMedia } from '../components/ui/ProductMedia';

type AdminTab = 'analytics' | 'orders' | 'products' | 'inventory' | 'customers' | 'media' | 'settings';

export function AdminDashboardPage() {
  const [tab, setTab] = useState<AdminTab>('analytics');
  const products = useAurayanStore((s) => s.products);
  const orders = useAurayanStore((s) => s.orders);
  const contactMessages = useAurayanStore((s) => s.contactMessages);
  const newsletterEmails = useAurayanStore((s) => s.newsletterEmails);
  const settings = useAurayanStore((s) => s.settings);
  const adjustStock = useAurayanStore((s) => s.adminAdjustStock);
  const updatePrice = useAurayanStore((s) => s.adminUpdateProductPrice);
  const advanceStatus = useAurayanStore((s) => s.adminAdvanceOrderStatus);
  const updatePayment = useAurayanStore((s) => s.adminUpdatePaymentStatus);
  const updateShipment = useAurayanStore((s) => s.adminUpdateShipment);
  const updateSettings = useAurayanStore((s) => s.adminUpdateSettings);

  const [carrierDraft, setCarrierDraft] = useState<Record<string, { carrier: string; ref: string }>>({});

  const grossValue = orders
    .filter((o) => o.fulfillmentStatus !== 'cancelled')
    .reduce((sum, o) => sum + o.totalCents, 0);
  const totalStock = products.reduce(
    (sum, p) => sum + p.variants.reduce((vSum, v) => vSum + v.stockOnHand, 0),
    0,
  );
  const lowStockCount = products.reduce(
    (sum, p) => sum + p.variants.filter((v) => v.stockOnHand <= v.reorderThreshold).length,
    0,
  );

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <header className="space-y-2 border-b aurayan-hairline pb-6">
        <p className="text-xs text-[#D4AF37]">Operations Console · Local Preview State (RLS-enforced in Supabase)</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Administrator Dashboard</h1>
      </header>

      <div className="flex flex-wrap gap-1.5 bg-[#111110] p-1 border aurayan-hairline w-fit">
        {([
          ['analytics', 'Analytics'],
          ['orders', `Orders (${orders.length})`],
          ['products', `Products (${products.length})`],
          ['inventory', 'Inventory'],
          ['customers', 'Customers & Inbox'],
          ['media', 'Media'],
          ['settings', 'Settings'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`h-9 px-4 text-xs transition-colors whitespace-nowrap cursor-pointer ${
              tab === key ? 'bg-[#D4AF37] text-[#080808] font-semibold' : 'text-[#B5AEA0] hover:text-[#F5F1E8]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'analytics' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-1">
              <p className="text-xs text-[#8B8477]">Active Order Value</p>
              <p className="font-mono text-3xl tabular-nums text-[#F5F1E8]">{formatMoney(grossValue)}</p>
            </div>
            <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-1">
              <p className="text-xs text-[#8B8477]">Total Orders</p>
              <p className="font-mono text-3xl tabular-nums text-[#F5F1E8]">{orders.length}</p>
            </div>
            <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-1">
              <p className="text-xs text-[#8B8477]">Units on Hand</p>
              <p className="font-mono text-3xl tabular-nums text-[#F5F1E8]">{totalStock}</p>
            </div>
            <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-1">
              <p className="text-xs text-[#8B8477]">Low Stock SKUs</p>
              <p className="font-mono text-3xl tabular-nums text-[#D4AF37]">{lowStockCount}</p>
            </div>
          </div>

          <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-4">
            <h2 className="font-display text-2xl text-[#F5F1E8]">Catalog Valuation Snapshot</h2>
            <div className="space-y-3">
              {products.map((p) => {
                const units = p.variants.reduce((sum, v) => sum + v.stockOnHand, 0);
                const maxBar = Math.max(40, units);
                return (
                  <div key={p.id} className="grid grid-cols-12 items-center gap-4 text-xs">
                    <span className="col-span-4 text-[#F5F1E8] truncate">{p.name}</span>
                    <div className="col-span-6 h-2 bg-[#1c1b19] overflow-hidden">
                      <div className="h-full bg-[#D4AF37]" style={{ width: `${Math.min(100, (units / maxBar) * 100)}%` }} />
                    </div>
                    <span className="col-span-2 text-right font-mono tabular-nums text-[#B5AEA0]">{units} units</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-5">
          {orders.map((order) => {
            const nextStates = getNextAllowedStatuses(order.fulfillmentStatus);
            const draft = carrierDraft[order.id] ?? {
              carrier: order.carrierName ?? '',
              ref: order.trackingReference ?? '',
            };
            return (
              <div key={order.id} className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b aurayan-hairline pb-4">
                  <div>
                    <p className="font-mono text-base text-[#F5F1E8]">{order.orderNumber}</p>
                    <p className="text-xs text-[#B5AEA0] mt-0.5">
                      {order.shippingAddress.recipientName} · {order.shippingAddress.city} · {formatMoney(order.totalCents)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-[#F5F1E8]">Fulfillment: {formatFulfillmentStatus(order.fulfillmentStatus)}</span>
                    <select
                      aria-label={`Payment status for ${order.orderNumber}`}
                      value={order.paymentStatus}
                      onChange={(e) => updatePayment(order.id, e.target.value as PaymentStatus)}
                      className="h-8 border aurayan-hairline bg-[#111110] px-2 text-xs text-[#D4AF37]"
                    >
                      <option value="unpaid">Unpaid (COD)</option>
                      <option value="pending_collection">Pending Collection</option>
                      <option value="collected">Collected</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {nextStates.map((ns) => (
                    <button
                      key={ns}
                      type="button"
                      onClick={() => advanceStatus(order.id, ns)}
                      className="h-9 border aurayan-hairline-gold px-4 text-xs text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] cursor-pointer"
                    >
                      Mark {formatFulfillmentStatus(ns)}
                    </button>
                  ))}
                  {nextStates.length === 0 && (
                    <span className="text-xs text-[#8B8477]">Terminal status ({formatPaymentStatus(order.paymentStatus)}).</span>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center pt-2 border-t aurayan-hairline">
                  <input
                    placeholder="Carrier name"
                    value={draft.carrier}
                    onChange={(e) => setCarrierDraft({ ...carrierDraft, [order.id]: { ...draft, carrier: e.target.value } })}
                    className="h-9 border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]"
                  />
                  <input
                    placeholder="Tracking reference"
                    value={draft.ref}
                    onChange={(e) => setCarrierDraft({ ...carrierDraft, [order.id]: { ...draft, ref: e.target.value } })}
                    className="h-9 border aurayan-hairline bg-[#111110] px-3 text-xs font-mono text-[#F5F1E8]"
                  />
                  <button
                    type="button"
                    onClick={() => updateShipment(order.id, draft.carrier, draft.ref)}
                    className="h-9 border aurayan-hairline px-4 text-xs text-[#F5F1E8] hover:border-[#D4AF37] cursor-pointer"
                  >
                    Save Dispatch Info
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'products' && (
        <div className="overflow-x-auto border aurayan-hairline">
          <table className="w-full text-left text-xs">
            <thead className="border-b aurayan-hairline bg-[#111110] text-[#B5AEA0]">
              <tr>
                <th className="p-4">Fragrance</th>
                <th className="p-4">Collection</th>
                <th className="p-4">Variant</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Price (USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {products.flatMap((p) =>
                p.variants.map((v) => (
                  <tr key={v.id} className="bg-[#0E0E0D]">
                    <td className="p-4 font-display text-base text-[#F5F1E8]">{p.name}</td>
                    <td className="p-4 text-[#B5AEA0]">{p.collectionName}</td>
                    <td className="p-4 text-[#B5AEA0]">{v.label}</td>
                    <td className="p-4 font-mono text-[#8B8477]">{v.sku}</td>
                    <td className="p-4">
                      <input
                        type="number"
                        min={1}
                        defaultValue={v.priceCents / 100}
                        aria-label={`Price for ${v.sku}`}
                        onBlur={(e) => {
                          const dollars = Number(e.target.value);
                          if (dollars > 0) updatePrice(v.id, Math.round(dollars * 100));
                        }}
                        className="h-8 w-24 border aurayan-hairline bg-[#111110] px-2 font-mono tabular-nums text-[#F5F1E8]"
                      />
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'inventory' && (
        <div className="overflow-x-auto border aurayan-hairline">
          <table className="w-full text-left text-xs">
            <thead className="border-b aurayan-hairline bg-[#111110] text-[#B5AEA0]">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">SKU</th>
                <th className="p-4">On Hand</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {products.flatMap((p) =>
                p.variants.map((v) => (
                  <tr key={v.id} className="bg-[#0E0E0D]">
                    <td className="p-4 text-[#F5F1E8]">{p.name} · {v.volumeMl}ml</td>
                    <td className="p-4 font-mono text-[#8B8477]">{v.sku}</td>
                    <td className="p-4 font-mono tabular-nums text-[#F5F1E8]">{v.stockOnHand}</td>
                    <td className="p-4 text-[#B5AEA0]">{v.stockOnHand <= v.reorderThreshold ? 'Low Stock' : 'Healthy'}</td>
                    <td className="p-4 text-right space-x-2">
                      <button type="button" onClick={() => adjustStock(v.id, -1)} className="h-7 w-7 border aurayan-hairline text-[#F5F1E8] cursor-pointer">-</button>
                      <button type="button" onClick={() => adjustStock(v.id, 1)} className="h-7 w-7 border aurayan-hairline text-[#F5F1E8] cursor-pointer">+</button>
                      <button type="button" onClick={() => adjustStock(v.id, 5)} className="h-7 border aurayan-hairline px-2 text-[#D4AF37] cursor-pointer">+5</button>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'customers' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-4">
            <h2 className="font-display text-2xl text-[#F5F1E8]">Contact Messages ({contactMessages.length})</h2>
            {contactMessages.length === 0 ? (
              <p className="text-xs text-[#8B8477]">No messages submitted yet.</p>
            ) : (
              contactMessages.map((m) => (
                <div key={m.id} className="border-t aurayan-hairline pt-3 text-xs space-y-1">
                  <p className="text-[#F5F1E8] font-medium">{m.subject} · {m.name}</p>
                  <p className="text-[#B5AEA0]">{m.message}</p>
                  <p className="text-[#8B8477]">{m.email} · {m.status}</p>
                </div>
              ))
            )}
          </div>
          <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-4">
            <h2 className="font-display text-2xl text-[#F5F1E8]">Newsletter Subscribers ({newsletterEmails.length})</h2>
            {newsletterEmails.length === 0 ? (
              <p className="text-xs text-[#8B8477]">No newsletter subscribers recorded yet.</p>
            ) : (
              <ul className="space-y-1.5 text-xs font-mono text-[#B5AEA0]">
                {newsletterEmails.map((em) => (
                  <li key={em}>{em}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === 'media' && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <div key={p.id} className="border aurayan-hairline bg-[#0E0E0D] overflow-hidden">
              <div className="aspect-[4/3]">
                <ProductMedia product={p} />
              </div>
              <div className="p-4 text-xs flex justify-between">
                <span className="text-[#F5F1E8]">{p.name}</span>
                <span className="text-[#8B8477]">{p.imageUrl ? 'Studio Photo' : 'Fallback Surface'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div className="max-w-lg border aurayan-hairline bg-[#0E0E0D] p-7 space-y-4">
          <h2 className="font-display text-2xl text-[#F5F1E8]">Website Settings</h2>
          <div>
            <label htmlFor="set-threshold" className="block text-xs text-[#B5AEA0] mb-1">Free shipping threshold (USD)</label>
            <input
              id="set-threshold"
              type="number"
              value={settings.freeShippingThresholdCents / 100}
              onChange={(e) => updateSettings({ freeShippingThresholdCents: Math.max(0, Number(e.target.value) * 100) })}
              className="h-10 w-full border aurayan-hairline bg-[#111110] px-3 font-mono text-sm text-[#F5F1E8]"
            />
          </div>
          <div>
            <label htmlFor="set-flat" className="block text-xs text-[#B5AEA0] mb-1">Flat shipping fee (USD)</label>
            <input
              id="set-flat"
              type="number"
              value={settings.flatShippingCents / 100}
              onChange={(e) => updateSettings({ flatShippingCents: Math.max(0, Number(e.target.value) * 100) })}
              className="h-10 w-full border aurayan-hairline bg-[#111110] px-3 font-mono text-sm text-[#F5F1E8]"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[#B5AEA0]">
            <input
              type="checkbox"
              checked={settings.codEnabled}
              onChange={(e) => updateSettings({ codEnabled: e.target.checked })}
              className="accent-[#D4AF37]"
            />
            Cash on Delivery checkout enabled
          </label>
        </div>
      )}
    </div>
  );
}
