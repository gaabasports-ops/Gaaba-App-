'use client';

import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CartProvider } from './cart/CartContext';
import { WishlistProvider } from './wishlist/WishlistContext';

type Toast = { id: number; message: string; tone: 'success' | 'error' | 'info' };
type ToastContextValue = { push: (message: string, tone?: Toast['tone']) => void };

const ToastContext = createContext<ToastContextValue>({ push: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((message: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3600);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex max-w-md items-center gap-3 border px-4 py-3 text-sm shadow-card ${
              toast.tone === 'error'
                ? 'border-blood bg-ink text-bone'
                : toast.tone === 'info'
                  ? 'border-ink-500 bg-ink text-bone'
                  : 'border-ink-500 bg-bone text-ink'
            }`}
          >
            <span className={`h-2 w-2 shrink-0 ${toast.tone === 'error' ? 'bg-blood' : toast.tone === 'info' ? 'bg-bone-400' : 'bg-ink'}`} />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function Providers({ children, isLoggedIn }: { children: React.ReactNode; isLoggedIn: boolean }) {
  return (
    <ToastProvider>
      <WishlistProvider isLoggedIn={isLoggedIn}>
        <CartProvider>{children}</CartProvider>
      </WishlistProvider>
    </ToastProvider>
  );
}
