'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export interface CartItemInput {
  productId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
  salePrice: number | null;
  variant: string;
  maxStock: number;
}

export interface BundleInput {
  bundleId: number;
  slug: string;
  name: string;
  image: string;
  price: number;
}

export interface CartLine {
  key: string;
  type: 'product' | 'bundle';
  productId?: number;
  bundleId?: number;
  slug: string;
  name: string;
  image: string;
  variant: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export interface Promo {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  min_order: number;
  description: string;
  amount: number;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  discount: number;
  total: number;
  promo: Promo | null;
  promoValid: boolean;
  addProduct: (item: CartItemInput, quantity?: number) => void;
  addBundle: (item: BundleInput, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  clear: () => void;
  applyPromo: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removePromo: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const STORAGE_KEY = 'gaaba_cart_v1';
const CartContext = createContext<CartContextValue | null>(null);

const round = (n: number) => Math.round(n * 100) / 100;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [promo, setPromo] = useState<Promo | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.lines)) setLines(parsed.lines);
        if (parsed.promo?.code) setPromo(parsed.promo);
      }
    } catch {
      // Ignore corrupt storage.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, promo }));
    } catch {
      // Storage full or unavailable.
    }
  }, [lines, promo, hydrated]);

  const addProduct = useCallback((item: CartItemInput, quantity = 1) => {
    const key = `p:${item.productId}:${item.variant}`;
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) =>
          l.key === key ? { ...l, quantity: Math.min(item.maxStock || 99, l.quantity + quantity) } : l,
        );
      }
      return [
        ...prev,
        {
          key,
          type: 'product',
          productId: item.productId,
          slug: item.slug,
          name: item.name,
          image: item.image,
          variant: item.variant,
          unitPrice: item.salePrice ?? item.price,
          quantity: Math.min(item.maxStock || 99, quantity),
          maxStock: item.maxStock || 99,
        },
      ];
    });
  }, []);

  const addBundle = useCallback((item: BundleInput, quantity = 1) => {
    const key = `b:${item.bundleId}`;
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) return prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(10, l.quantity + quantity) } : l));
      return [
        ...prev,
        {
          key,
          type: 'bundle',
          bundleId: item.bundleId,
          slug: item.slug,
          name: item.name,
          image: item.image,
          variant: 'Bundle',
          unitPrice: item.price,
          quantity,
          maxStock: 10,
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setLines((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, quantity: Math.max(0, Math.min(l.maxStock, quantity)) } : l))
        .filter((l) => l.quantity > 0),
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setPromo(null);
  }, []);

  const subtotal = useMemo(() => round(lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)), [lines]);
  const count = useMemo(() => lines.reduce((sum, l) => sum + l.quantity, 0), [lines]);
  const promoValid = Boolean(promo && subtotal >= promo.min_order && subtotal > 0);
  const discount = useMemo(() => {
    if (!promo || !promoValid) return 0;
    const raw = promo.type === 'percent' ? subtotal * (promo.value / 100) : promo.value;
    return round(Math.min(raw, subtotal));
  }, [promo, promoValid, subtotal]);

  const applyPromo = useCallback(
    async (code: string) => {
      try {
        const res = await fetch('/api/promo', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code.trim().toUpperCase(), subtotal }),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'This promo code is not valid.' };
        setPromo(data);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not apply the code. Please try again.' };
      }
    },
    [subtotal],
  );

  const removePromo = useCallback(() => setPromo(null), []);

  const value = useMemo(
    () => ({
      lines,
      count,
      subtotal,
      discount,
      total: round(subtotal - discount),
      promo,
      promoValid,
      addProduct,
      addBundle,
      updateQuantity,
      removeLine,
      clear,
      applyPromo,
      removePromo,
      drawerOpen,
      setDrawerOpen,
    }),
    [lines, count, subtotal, discount, promo, promoValid, addProduct, addBundle, updateQuantity, removeLine, clear, applyPromo, removePromo, drawerOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
