import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAurayanStore } from '../store/useAurayanStore';
import { supabase } from '../lib/supabase';
import { formatMoney } from '../utils/commerce';
import { formatFulfillmentStatus, formatPaymentStatus } from '../utils/orderLifecycle';

type Tab = 'overview' | 'orders' | 'addresses' | 'profile' | 'notifications';

export function AccountDashboardPage() {
  const [tab, setTab] = useState<Tab>('overview');
  const user = useAurayanStore((s) => s.user);
  const orders = useAurayanStore((s) => s.orders);
  const addresses = useAurayanStore((s) => s.addresses);
  const notifications = useAurayanStore((s) => s.notifications);
  const updateProfile = useAurayanStore((s) => s.updateProfile);
  const signOutUser = useAurayanStore((s) => s.signOutUser);
  const addAddress = useAurayanStore((s) => s.addAddress);
  const removeAddress = useAurayanStore((s) => s.removeAddress);
  const setDefaultAddress = useAurayanStore((s) => s.setDefaultAddress);
  const markRead = useAurayanStore((s) => s.markNotificationRead);
  const markAllRead = useAurayanStore((s) => s.markAllNotificationsRead);

  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const [newAddr, setNewAddr] = useState({ label: 'Office', recipientName: '', phone: '', line1: '', city: '', state: '', postalCode: '', country: 'United States' });

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleSignOut = async () => {
    setSignOutError(null);
    if (user.authMode === 'supabase' && supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        setSignOutError('Sign out failed. Please try again.');
        return;
      }
    }
    signOutUser();
  };

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({ fullName, phone });
  };

  const handleAddAddr = (e: FormEvent) => {
    e.preventDefault();
    if (!newAddr.recipientName || !newAddr.line1 || !newAddr.city) return;
    addAddress({ ...newAddr, isDefault: addresses.length === 0 });
    setNewAddr({ label: 'Home', recipientName: '', phone: '', line1: '', city: '', state: '', postalCode: '', country: 'United States' });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b aurayan-hairline pb-6">
        <div className="space-y-1">
          <p className="text-xs text-[#D4AF37]">Customer Dashboard · {user.authMode === 'supabase' ? 'Supabase Session' : 'Preview Session'}</p>
          <h1 className="font-display text-4xl text-[#F5F1E8]">{user.fullName}</h1>
          <p className="text-xs text-[#8B8477]">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin" className="h-9 inline-flex items-center border aurayan-hairline px-4 text-xs text-[#F5F1E8] hover:border-[#D4AF37]">
            Admin Console
          </Link>
          {user.isAuthenticated ? (
            <button type="button" onClick={() => void handleSignOut()} className="h-9 border aurayan-hairline px-4 text-xs text-[#B5AEA0] hover:text-[#F5F1E8] cursor-pointer">
              Sign Out
            </button>
          ) : (
            <Link to="/login" className="h-9 inline-flex items-center bg-[#D4AF37] px-4 text-xs font-semibold text-[#080808]">
              Sign In
            </Link>
          )}
        </div>
      </header>

      {signOutError && <p role="alert" className="text-xs text-[#e37d8e]">{signOutError}</p>}

      <div className="flex flex-wrap gap-1.5 bg-[#111110] p-1 border aurayan-hairline w-fit">
        {([
          ['overview', 'Overview'],
          ['orders', `Orders (${orders.length})`],
          ['addresses', `Addresses (${addresses.length})`],
          ['profile', 'Profile'],
          ['notifications', `Notifications (${unreadCount})`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`h-9 px-4 text-xs transition-colors cursor-pointer ${tab === key ? 'bg-[#D4AF37] text-[#080808] font-semibold' : 'text-[#B5AEA0] hover:text-[#F5F1E8]'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-1">
            <p className="text-xs text-[#8B8477]">Orders Placed</p>
            <p className="font-mono text-3xl tabular-nums text-[#F5F1E8]">{orders.length}</p>
          </div>
          <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-1">
            <p className="text-xs text-[#8B8477]">Saved Addresses</p>
            <p className="font-mono text-3xl tabular-nums text-[#F5F1E8]">{addresses.length}</p>
          </div>
          <div className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-1">
            <p className="text-xs text-[#8B8477]">Unread Alerts</p>
            <p className="font-mono text-3xl tabular-nums text-[#D4AF37]">{unreadCount}</p>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border aurayan-hairline bg-[#0E0E0D] p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="font-mono text-sm text-[#F5F1E8]">{order.orderNumber}</p>
                <p className="text-xs text-[#B5AEA0]">
                  {formatFulfillmentStatus(order.fulfillmentStatus)} · {formatPaymentStatus(order.paymentStatus)} · {order.items.length} item(s)
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono text-sm tabular-nums text-[#F5F1E8]">{formatMoney(order.totalCents)}</span>
                <Link to={`/track-order?order=${order.orderNumber}`} className="border aurayan-hairline px-3.5 py-2 text-xs text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808]">
                  Track
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            {addresses.map((a) => (
              <div key={a.id} className="border aurayan-hairline bg-[#0E0E0D] p-6 space-y-2">
                <div className="flex justify-between">
                  <p className="text-sm font-medium text-[#F5F1E8]">{a.label} {a.isDefault ? '· Default' : ''}</p>
                  <div className="flex gap-3 text-xs">
                    {!a.isDefault && (
                      <button type="button" onClick={() => setDefaultAddress(a.id)} className="text-[#D4AF37] cursor-pointer">Set Default</button>
                    )}
                    <button type="button" onClick={() => removeAddress(a.id)} className="text-[#8B8477] hover:text-[#e37d8e] cursor-pointer">Remove</button>
                  </div>
                </div>
                <p className="text-xs text-[#B5AEA0]">{a.recipientName} · {a.phone}</p>
                <p className="text-xs text-[#8B8477]">{a.line1}, {a.city}, {a.state} {a.postalCode}, {a.country}</p>
              </div>
            ))}
          </div>
          <form onSubmit={handleAddAddr} className="lg:col-span-5 border aurayan-hairline bg-[#0E0E0D] p-6 space-y-3">
            <h2 className="font-display text-2xl text-[#F5F1E8]">Add Address</h2>
            <input placeholder="Recipient name" value={newAddr.recipientName} onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })} className="h-10 w-full border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]" />
            <input placeholder="Phone" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="h-10 w-full border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]" />
            <input placeholder="Street address" value={newAddr.line1} onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })} className="h-10 w-full border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]" />
            <div className="grid grid-cols-3 gap-2">
              <input placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="h-10 border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]" />
              <input placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="h-10 border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]" />
              <input placeholder="Postal" value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} className="h-10 border aurayan-hairline bg-[#111110] px-3 text-xs text-[#F5F1E8]" />
            </div>
            <button type="submit" className="h-10 w-full bg-[#D4AF37] text-xs font-semibold text-[#080808] cursor-pointer">Save Address</button>
          </form>
        </div>
      )}

      {tab === 'profile' && (
        <form onSubmit={handleProfileSave} className="max-w-lg border aurayan-hairline bg-[#0E0E0D] p-7 space-y-4">
          <h2 className="font-display text-2xl text-[#F5F1E8]">Profile Settings</h2>
          <div>
            <label htmlFor="prof-name" className="block text-xs text-[#B5AEA0] mb-1">Full name</label>
            <input id="prof-name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-10 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs text-[#B5AEA0] mb-1">Phone</label>
            <input id="prof-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-10 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
          </div>
          <button type="submit" className="h-10 bg-[#D4AF37] px-6 text-xs font-semibold text-[#080808] cursor-pointer">Save Changes</button>
        </form>
      )}

      {tab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={markAllRead} className="text-xs text-[#D4AF37] hover:underline cursor-pointer">Mark all as read</button>
          </div>
          {notifications.map((n) => (
            <div key={n.id} className={`border p-5 flex items-center justify-between gap-4 ${n.read ? 'aurayan-hairline bg-[#0E0E0D]' : 'aurayan-hairline-gold bg-[#14120c]'}`}>
              <div>
                <p className="text-sm font-medium text-[#F5F1E8]">{n.title}</p>
                <p className="text-xs text-[#B5AEA0] mt-0.5">{n.message}</p>
              </div>
              {!n.read && (
                <button type="button" onClick={() => markRead(n.id)} className="text-xs text-[#D4AF37] shrink-0 cursor-pointer">Mark read</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
