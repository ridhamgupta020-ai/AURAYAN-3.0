import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEMO_COUPONS, DEMO_PRODUCTS } from '../data/catalog';
import type {
  Address,
  CartItem,
  ContactMessage,
  Coupon,
  FulfillmentStatus,
  NotificationItem,
  Order,
  PaymentStatus,
  Product,
  UserProfile,
  WebsiteSettings,
} from '../types/domain';
import { calculateTotals, evaluateCoupon } from '../utils/commerce';
import { canCustomerCancel, canCustomerRequestReturn, canTransitionStatus, formatFulfillmentStatus } from '../utils/orderLifecycle';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'gold' | 'error' | 'neutral';
}

interface AurayanState {
  products: Product[];
  coupons: Coupon[];
  cart: CartItem[];
  wishlist: string[];
  appliedCouponCode: string | null;
  cartDrawerOpen: boolean;
  user: UserProfile;
  addresses: Address[];
  orders: Order[];
  notifications: NotificationItem[];
  contactMessages: ContactMessage[];
  newsletterEmails: string[];
  settings: WebsiteSettings;
  toasts: ToastMessage[];

  // UI & Cart
  setCartDrawerOpen: (open: boolean) => void;
  pushToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  addToCart: (product: Product, variantId: string, quantity?: number) => { ok: boolean; message: string };
  updateCartQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { valid: boolean; message: string };
  clearCoupon: () => void;
  toggleWishlist: (productId: string) => void;

  // Auth (Preview local session or mirrored Supabase session)
  signInPreview: (email: string, fullName: string, role?: UserProfile['role']) => void;
  setSupabaseUser: (user: { id: string; email: string; fullName: string; phone?: string | null }) => void;
  signOutUser: () => void;
  updateProfile: (patch: Partial<Pick<UserProfile, 'fullName' | 'phone'>>) => void;

  // Addresses
  addAddress: (address: Omit<Address, 'id'>) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;

  // Orders (COD strictly separates payment and fulfillment status)
  placeCodOrder: (params: {
    idempotencyKey: string;
    shippingAddress: Omit<Address, 'id' | 'isDefault'>;
    customerNote?: string;
  }) => { ok: boolean; order?: Order; message: string };
  customerCancelOrder: (orderId: string, reason: string) => { ok: boolean; message: string };
  customerRequestReturn: (orderId: string, reason: string) => { ok: boolean; message: string };
  adminAdvanceOrderStatus: (orderId: string, nextStatus: FulfillmentStatus, note?: string) => { ok: boolean; message: string };
  adminUpdatePaymentStatus: (orderId: string, paymentStatus: PaymentStatus) => void;
  adminUpdateShipment: (orderId: string, carrierName: string, trackingReference: string) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Admin Catalog & Inventory
  adminAdjustStock: (variantId: string, delta: number) => void;
  adminAddProduct: (product: Product) => void;
  adminUpdateProductPrice: (variantId: string, priceCents: number) => void;
  adminUpdateSettings: (patch: Partial<WebsiteSettings>) => void;

  // Forms
  submitContactMessage: (msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>) => void;
  updateContactStatus: (id: string, status: ContactMessage['status']) => void;
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };

  // Reviews
  addReview: (productId: string, authorName: string, rating: number, title: string, body: string) => void;
}

const DEFAULT_USER: UserProfile = {
  id: 'preview-guest',
  email: 'guest@aurayan.demo',
  fullName: 'Atelier Guest',
  phone: '+1 555 019 4820',
  role: 'customer',
  isAuthenticated: false,
  authMode: 'preview',
};

const SEED_ADDRESSES: Address[] = [
  {
    id: 'addr-demo-1',
    label: 'Primary Residence',
    recipientName: 'Elena Vance',
    phone: '+1 555 014 2910',
    line1: '420 Mercer Street, Apt 6B',
    line2: 'SoHo District',
    city: 'New York',
    state: 'NY',
    postalCode: '10012',
    country: 'United States',
    isDefault: true,
  },
];

const SEED_ORDER: Order = {
  id: 'ord-seed-1042',
  orderNumber: 'AUR-2026-84F2C1',
  userId: 'preview-guest',
  customerEmail: 'guest@aurayan.demo',
  idempotencyKey: 'seed-initial-order-key',
  paymentMethod: 'cash_on_delivery',
  paymentStatus: 'unpaid',
  fulfillmentStatus: 'processing',
  subtotalCents: 31000,
  discountCents: 0,
  shippingCents: 0,
  totalCents: 31000,
  shippingAddress: {
    label: 'Primary Residence',
    recipientName: 'Elena Vance',
    phone: '+1 555 014 2910',
    line1: '420 Mercer Street, Apt 6B',
    line2: 'SoHo District',
    city: 'New York',
    state: 'NY',
    postalCode: '10012',
    country: 'United States',
  },
  items: [
    {
      productId: 'prod-noir',
      variantId: 'var-noir-100',
      productName: 'AURAYAN NOIR',
      variantLabel: '100 ml Flacon',
      sku: 'AUR-NOIR-100',
      unitPriceCents: 31000,
      quantity: 1,
      lineTotalCents: 31000,
    },
  ],
  history: [
    {
      status: 'pending',
      note: 'Demonstration Cash on Delivery order placed (payment unpaid).',
      timestamp: '2026-12-18T14:20:00Z',
    },
    {
      status: 'confirmed',
      note: 'Order verified by atelier dispatch.',
      timestamp: '2026-12-19T09:10:00Z',
    },
    {
      status: 'processing',
      note: 'Flacon undergoing inspection and rigid obsidian box packing.',
      timestamp: '2026-12-20T08:00:00Z',
    },
  ],
  createdAt: '2026-12-18T14:20:00Z',
  updatedAt: '2026-12-20T08:00:00Z',
};

const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Demonstration Order Confirmed',
    message: 'Sample order AUR-2026-84F2C1 moved to Processing. Payment remains Unpaid until delivery.',
    category: 'order',
    read: false,
    createdAt: '2026-12-20T08:00:00Z',
    orderNumber: 'AUR-2026-84F2C1',
  },
  {
    id: 'notif-2',
    title: 'Image Atelier Ready',
    message: 'Inspect all six fragrances with layered cap opening, macro atomizer photography, and zoom.',
    category: 'collection',
    read: true,
    createdAt: '2026-12-15T12:00:00Z',
  },
];

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
}

export const useAurayanStore = create<AurayanState>()(
  persist(
    (set, get) => ({
      products: DEMO_PRODUCTS,
      coupons: DEMO_COUPONS,
      cart: [],
      wishlist: ['prod-noir', 'prod-rose-imperiale'],
      appliedCouponCode: null,
      cartDrawerOpen: false,
      user: DEFAULT_USER,
      addresses: SEED_ADDRESSES,
      orders: [SEED_ORDER],
      notifications: SEED_NOTIFICATIONS,
      contactMessages: [],
      newsletterEmails: [],
      settings: {
        storeName: 'AURAYAN',
        tagline: 'Haute Parfumerie',
        codEnabled: true,
        freeShippingThresholdCents: 18000,
        flatShippingCents: 1500,
        demoBannerVisible: true,
        contactEmail: 'atelier@aurayan.example',
        atelierCity: 'Paris · Dubai · Mumbai',
      },
      toasts: [],

      setCartDrawerOpen: (open) => set({ cartDrawerOpen: open }),

      pushToast: (text, tone = 'gold') => {
        const id = makeId('toast');
        set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, tone }] }));
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
          }, 3400);
        }
      },

      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      addToCart: (product, variantId, quantity = 1) => {
        const variant = product.variants.find((v) => v.id === variantId);
        if (!variant) return { ok: false, message: 'Selected size is unavailable.' };
        const existing = get().cart.find((i) => i.variantId === variantId);
        const nextQty = (existing?.quantity ?? 0) + quantity;
        if (nextQty > variant.stockOnHand) {
          get().pushToast(`Only ${variant.stockOnHand} unit(s) available for ${variant.label}.`, 'error');
          return { ok: false, message: 'Exceeds current stock.' };
        }
        set((s) => ({
          cart: existing
            ? s.cart.map((i) => (i.variantId === variantId ? { ...i, quantity: nextQty } : i))
            : [
                ...s.cart,
                {
                  variantId: variant.id,
                  productId: product.id,
                  slug: product.slug,
                  productName: product.name,
                  variantLabel: variant.label,
                  sku: variant.sku,
                  unitPriceCents: variant.priceCents,
                  quantity,
                  imageUrl: product.imageUrl,
                  accentHex: product.accentHex,
                },
              ],
          cartDrawerOpen: true,
        }));
        get().pushToast(`Added ${product.name} (${variant.label}) to bag.`);
        return { ok: true, message: 'Added to bag.' };
      },

      updateCartQuantity: (variantId, quantity) => {
        if (quantity <= 0) {
          get().removeFromCart(variantId);
          return;
        }
        const product = get().products.find((p) => p.variants.some((v) => v.id === variantId));
        const variant = product?.variants.find((v) => v.id === variantId);
        const capped = variant ? Math.min(quantity, variant.stockOnHand, 20) : Math.min(quantity, 20);
        set((s) => ({
          cart: s.cart.map((item) => (item.variantId === variantId ? { ...item, quantity: capped } : item)),
        }));
      },

      removeFromCart: (variantId) =>
        set((s) => ({
          cart: s.cart.filter((item) => item.variantId !== variantId),
        })),

      clearCart: () => set({ cart: [], appliedCouponCode: null }),

      applyCoupon: (code) => {
        const subtotal = get().cart.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
        const result = evaluateCoupon(code, subtotal, get().coupons);
        if (result.valid && result.coupon) {
          set({ appliedCouponCode: result.coupon.code });
          get().pushToast(result.message);
        } else {
          get().pushToast(result.message, 'error');
        }
        return { valid: result.valid, message: result.message };
      },

      clearCoupon: () => set({ appliedCouponCode: null }),

      toggleWishlist: (productId) => {
        const exists = get().wishlist.includes(productId);
        set((s) => ({
          wishlist: exists ? s.wishlist.filter((id) => id !== productId) : [...s.wishlist, productId],
        }));
        get().pushToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'neutral');
      },

      signInPreview: (email, fullName, role = 'customer') => {
        set({
          user: {
            id: `preview-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
            email: email.trim().toLowerCase(),
            fullName: fullName.trim() || 'Atelier Member',
            phone: '+1 555 014 2910',
            role,
            isAuthenticated: true,
            authMode: 'preview',
          },
        });
        get().pushToast(`Signed in to preview session as ${fullName || email}.`);
      },

      setSupabaseUser: (user) => {
        set({
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName || user.email.split('@')[0] || 'AURAYAN Member',
            phone: user.phone ?? '',
            role: 'customer',
            isAuthenticated: true,
            authMode: 'supabase',
          },
        });
      },

      signOutUser: () => {
        const wasAuthenticated = get().user.isAuthenticated;
        set({ user: DEFAULT_USER });
        if (wasAuthenticated) get().pushToast('Signed out.', 'neutral');
      },

      updateProfile: (patch) => {
        set((s) => ({ user: { ...s.user, ...patch } }));
        get().pushToast('Profile details updated.');
      },

      addAddress: (address) => {
        const next: Address = { ...address, id: makeId('addr') };
        set((s) => ({
          addresses: next.isDefault
            ? [...s.addresses.map((a) => ({ ...a, isDefault: false })), next]
            : [...s.addresses, next],
        }));
        get().pushToast('Address saved.');
      },

      removeAddress: (id) => {
        set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) }));
        get().pushToast('Address removed.', 'neutral');
      },

      setDefaultAddress: (id) => {
        set((s) => ({
          addresses: s.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
        }));
      },

      placeCodOrder: ({ idempotencyKey, shippingAddress, customerNote }) => {
        const state = get();
        const existingReplay = state.orders.find((o) => o.idempotencyKey === idempotencyKey);
        if (existingReplay) {
          return { ok: true, order: existingReplay, message: 'Order already created.' };
        }
        if (state.cart.length === 0) {
          return { ok: false, message: 'Your shopping bag is empty.' };
        }

        // Verify live stock and re-derive unit prices from catalog (never trust stale cart prices)
        const snapshotItems: Order['items'] = [];
        for (const item of state.cart) {
          const prod = state.products.find((p) => p.id === item.productId);
          const variant = prod?.variants.find((v) => v.id === item.variantId);
          if (!prod || !variant) {
            return { ok: false, message: `${item.productName} is no longer available.` };
          }
          if (variant.stockOnHand < item.quantity) {
            return { ok: false, message: `Insufficient stock for ${prod.name} (${variant.label}).` };
          }
          snapshotItems.push({
            productId: prod.id,
            variantId: variant.id,
            productName: prod.name,
            variantLabel: variant.label,
            sku: variant.sku,
            unitPriceCents: variant.priceCents,
            quantity: item.quantity,
            lineTotalCents: variant.priceCents * item.quantity,
          });
        }

        const rawSubtotal = snapshotItems.reduce((sum, i) => sum + i.lineTotalCents, 0);
        const couponCheck = state.appliedCouponCode
          ? evaluateCoupon(state.appliedCouponCode, rawSubtotal, state.coupons)
          : { valid: false, discountCents: 0, coupon: undefined };

        const totals = calculateTotals(
          snapshotItems,
          couponCheck.valid ? couponCheck.discountCents : 0,
          state.settings.freeShippingThresholdCents,
          state.settings.flatShippingCents,
        );

        const now = new Date().toISOString();
        const codeSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();
        const newOrder: Order = {
          id: makeId('ord'),
          orderNumber: `AUR-2026-${codeSuffix}`,
          userId: state.user.id,
          customerEmail: state.user.email,
          idempotencyKey,
          paymentMethod: 'cash_on_delivery',
          paymentStatus: 'unpaid',
          fulfillmentStatus: 'pending',
          subtotalCents: totals.subtotalCents,
          discountCents: totals.discountCents,
          shippingCents: totals.shippingCents,
          totalCents: totals.totalCents,
          couponCode: couponCheck.valid ? couponCheck.coupon?.code : undefined,
          shippingAddress,
          customerNote: customerNote?.trim() || undefined,
          items: snapshotItems,
          history: [
            {
              status: 'pending',
              note: 'Order placed via Cash on Delivery. Payment remains Unpaid until delivery collection.',
              timestamp: now,
            },
          ],
          createdAt: now,
          updatedAt: now,
        };

        // Atomically decrement local stock and clear cart
        const nextProducts = state.products.map((prod) => ({
          ...prod,
          variants: prod.variants.map((v) => {
            const ordered = snapshotItems.find((i) => i.variantId === v.id);
            return ordered ? { ...v, stockOnHand: Math.max(0, v.stockOnHand - ordered.quantity) } : v;
          }),
        }));

        const nextNotif: NotificationItem = {
          id: makeId('notif'),
          title: 'Order Placed (Cash on Delivery)',
          message: `Order ${newOrder.orderNumber} is Pending confirmation. Payment due upon delivery.`,
          category: 'order',
          read: false,
          createdAt: now,
          orderNumber: newOrder.orderNumber,
        };

        set({
          products: nextProducts,
          orders: [newOrder, ...state.orders],
          notifications: [nextNotif, ...state.notifications],
          cart: [],
          appliedCouponCode: null,
          cartDrawerOpen: false,
        });

        get().pushToast(`Order ${newOrder.orderNumber} confirmed as Cash on Delivery.`);
        return { ok: true, order: newOrder, message: 'Order placed successfully.' };
      },

      customerCancelOrder: (orderId, reason) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return { ok: false, message: 'Order not found.' };
        if (!canCustomerCancel(order.fulfillmentStatus)) {
          return { ok: false, message: 'Dispatched orders cannot be cancelled.' };
        }
        const now = new Date().toISOString();
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  fulfillmentStatus: 'cancelled',
                  cancellationReason: reason.trim(),
                  updatedAt: now,
                  history: [
                    ...o.history,
                    { status: 'cancelled', note: `Cancelled by customer: ${reason.trim()}`, timestamp: now },
                  ],
                }
              : o,
          ),
          // Restock items
          products: s.products.map((p) => ({
            ...p,
            variants: p.variants.map((v) => {
              const item = order.items.find((i) => i.variantId === v.id);
              return item ? { ...v, stockOnHand: v.stockOnHand + item.quantity } : v;
            }),
          })),
        }));
        get().pushToast(`Order ${order.orderNumber} cancelled and stock restored.`, 'neutral');
        return { ok: true, message: 'Order cancelled.' };
      },

      customerRequestReturn: (orderId, reason) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order || !canCustomerRequestReturn(order.fulfillmentStatus)) {
          return { ok: false, message: 'Return requests are only eligible for delivered orders.' };
        }
        const now = new Date().toISOString();
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  fulfillmentStatus: 'return_requested',
                  returnReason: reason.trim(),
                  updatedAt: now,
                  history: [
                    ...o.history,
                    { status: 'return_requested', note: `Return requested: ${reason.trim()}`, timestamp: now },
                  ],
                }
              : o,
          ),
        }));
        get().pushToast(`Return requested for ${order.orderNumber}.`);
        return { ok: true, message: 'Return requested.' };
      },

      adminAdvanceOrderStatus: (orderId, nextStatus, note) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return { ok: false, message: 'Order not found.' };
        if (!canTransitionStatus(order.fulfillmentStatus, nextStatus)) {
          return {
            ok: false,
            message: `Invalid transition from ${formatFulfillmentStatus(order.fulfillmentStatus)} to ${formatFulfillmentStatus(nextStatus)}.`,
          };
        }
        const now = new Date().toISOString();
        const eventNote = note?.trim() || `Status advanced to ${formatFulfillmentStatus(nextStatus)}.`;
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  fulfillmentStatus: nextStatus,
                  updatedAt: now,
                  history: [...o.history, { status: nextStatus, note: eventNote, timestamp: now }],
                }
              : o,
          ),
          notifications: [
            {
              id: makeId('notif'),
              title: `Order ${formatFulfillmentStatus(nextStatus)}`,
              message: `${order.orderNumber} is now ${formatFulfillmentStatus(nextStatus)}.`,
              category: 'order',
              read: false,
              createdAt: now,
              orderNumber: order.orderNumber,
            },
            ...s.notifications,
          ],
        }));
        get().pushToast(`${order.orderNumber} updated to ${formatFulfillmentStatus(nextStatus)}.`);
        return { ok: true, message: 'Status updated.' };
      },

      adminUpdatePaymentStatus: (orderId, paymentStatus) => {
        const now = new Date().toISOString();
        set((s) => ({
          orders: s.orders.map((o) => (o.id === orderId ? { ...o, paymentStatus, updatedAt: now } : o)),
        }));
        get().pushToast('Cash on Delivery payment status updated.');
      },

      adminUpdateShipment: (orderId, carrierName, trackingReference) => {
        const now = new Date().toISOString();
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId
              ? { ...o, carrierName: carrierName.trim(), trackingReference: trackingReference.trim(), updatedAt: now }
              : o,
          ),
        }));
        get().pushToast('Shipment carrier details saved.');
      },

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

      adminAdjustStock: (variantId, delta) => {
        set((s) => ({
          products: s.products.map((p) => ({
            ...p,
            variants: p.variants.map((v) =>
              v.id === variantId ? { ...v, stockOnHand: Math.max(0, v.stockOnHand + delta) } : v,
            ),
          })),
        }));
        get().pushToast('Inventory updated.', 'neutral');
      },

      adminAddProduct: (product) => {
        set((s) => ({ products: [product, ...s.products] }));
        get().pushToast(`${product.name} added to catalog.`);
      },

      adminUpdateProductPrice: (variantId, priceCents) => {
        if (priceCents <= 0) return;
        set((s) => ({
          products: s.products.map((p) => ({
            ...p,
            variants: p.variants.map((v) => (v.id === variantId ? { ...v, priceCents } : v)),
          })),
        }));
        get().pushToast('Variant price updated.');
      },

      adminUpdateSettings: (patch) => {
        set((s) => ({ settings: { ...s.settings, ...patch } }));
        get().pushToast('Website settings saved.');
      },

      submitContactMessage: (msg) => {
        set((s) => ({
          contactMessages: [
            { ...msg, id: makeId('msg'), status: 'open', createdAt: new Date().toISOString() },
            ...s.contactMessages,
          ],
        }));
        get().pushToast('Your message has been received by the atelier.');
      },

      updateContactStatus: (id, status) =>
        set((s) => ({
          contactMessages: s.contactMessages.map((m) => (m.id === id ? { ...m, status } : m)),
        })),

      subscribeNewsletter: (email) => {
        const clean = email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
          return { ok: false, message: 'Enter a valid email address.' };
        }
        if (get().newsletterEmails.includes(clean)) {
          return { ok: true, message: 'This email is already subscribed.' };
        }
        set((s) => ({ newsletterEmails: [clean, ...s.newsletterEmails] }));
        get().pushToast('Welcome to the AURAYAN private dispatch.');
        return { ok: true, message: 'Subscribed to private dispatches.' };
      },

      addReview: (productId, authorName, rating, title, body) => {
        const now = new Date().toISOString().slice(0, 10);
        set((s) => ({
          products: s.products.map((p) => {
            if (p.id !== productId) return p;
            const nextReviews = [
              {
                id: makeId('rev'),
                productId,
                authorName: authorName.trim() || 'Guest Collector',
                rating,
                title: title.trim(),
                body: body.trim(),
                createdAt: now,
                verifiedPurchase: false,
              },
              ...p.reviews,
            ];
            const totalRatings = p.reviewCount + 1;
            const newAvg = Number(((p.ratingAvg * p.reviewCount + rating) / totalRatings).toFixed(2));
            return { ...p, reviews: nextReviews, reviewCount: totalRatings, ratingAvg: newAvg };
          }),
        }));
        get().pushToast('Thank you for sharing your review.');
      },
    }),
    {
      name: 'aurayan-store-v2',
      partialize: (s) => ({
        products: s.products,
        cart: s.cart,
        wishlist: s.wishlist,
        appliedCouponCode: s.appliedCouponCode,
        user: s.user,
        addresses: s.addresses,
        orders: s.orders,
        notifications: s.notifications,
        contactMessages: s.contactMessages,
        newsletterEmails: s.newsletterEmails,
        settings: s.settings,
      }),
    },
  ),
);
