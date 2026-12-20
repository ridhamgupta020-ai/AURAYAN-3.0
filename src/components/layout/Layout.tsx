import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useAurayanStore } from '../../store/useAurayanStore';
import { CartDrawer } from './CartDrawer';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

export function Layout({ children, hideFooter = false }: { children: ReactNode; hideFooter?: boolean }) {
  const toasts = useAurayanStore((s) => s.toasts);
  const dismissToast = useAurayanStore((s) => s.dismissToast);

  return (
    <div className="min-h-screen flex flex-col bg-[#080808] text-[#F5F1E8]">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      {!hideFooter && <SiteFooter />}
      <CartDrawer />

      {/* Minimal non-intrusive toast stack */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`flex items-center justify-between gap-4 border px-4 py-3 text-xs shadow-xl ${
                t.tone === 'error'
                  ? 'border-[#8f3344] bg-[#2a1016] text-[#F5F1E8]'
                  : t.tone === 'neutral'
                    ? 'aurayan-hairline bg-[#141413] text-[#F5F1E8]'
                    : 'aurayan-hairline-gold bg-[#14120d] text-[#F5F1E8]'
              }`}
            >
              <span>{t.text}</span>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss message"
                className="text-[#B5AEA0] hover:text-[#F5F1E8] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
