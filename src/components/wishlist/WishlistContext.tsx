'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

interface WishlistContextValue {
  ids: number[];
  count: number;
  has: (id: number) => boolean;
  toggle: (id: number) => void;
}

const STORAGE_KEY = 'gaaba_wishlist_v1';
const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children, isLoggedIn }: { children: React.ReactNode; isLoggedIn: boolean }) {
  const [ids, setIds] = useState<number[]>([]);
  const hydrated = useRef(false);
  const synced = useRef(false);

  useEffect(() => {
    let local: number[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) local = JSON.parse(raw);
      if (Array.isArray(local)) setIds(local);
    } catch {
      // Ignore corrupt storage.
    }
    hydrated.current = true;

    if (isLoggedIn) {
      fetch('/api/account/wishlist')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          const merged = [...new Set([...(data.ids || []), ...local])];
          setIds(merged);
          synced.current = true;
          fetch('/api/account/wishlist', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: merged }),
          }).catch(() => {});
        })
        .catch(() => {});
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Ignore.
    }
  }, [ids]);

  const toggle = useCallback(
    (id: number) => {
      setIds((prev) => {
        const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
        if (isLoggedIn) {
          fetch('/api/account/wishlist', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: next }),
          }).catch(() => {});
        }
        return next;
      });
    },
    [isLoggedIn],
  );

  const value = useMemo(
    () => ({ ids, count: ids.length, has: (id: number) => ids.includes(id), toggle }),
    [ids, toggle],
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
