'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { readCart, resolveLines, writeCart, type CartLine, type ResolvedLine } from '@/lib/cart';

type CartContextValue = {
  /** Raw lines, as stored. */
  lines: CartLine[];
  /** Lines resolved against the catalogue — what the cart page renders. */
  resolved: ResolvedLine[];
  count: number;
  /**
   * False until the stored cart has been read. The counter and the cart page
   * render from an empty cart on the server and on the first client pass, so
   * the static HTML and the first paint agree; everything that depends on the
   * real contents waits for this.
   */
  ready: boolean;
  add: (slug: string, planIndex: number) => void;
  setPlan: (slug: string, planIndex: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  has: (slug: string) => boolean;
};

const CartContext = createContext<CartContextValue | null>(null);

/**
 * The cart, held in React state and mirrored to localStorage.
 *
 * It sits inside the theme and above the layout, so the header counter and the
 * cart page read the same state without either of them owning it. Nothing is
 * sent anywhere: there is no account, no server call and no database, and this
 * provider is the only thing that knows what is in the cart.
 *
 * It is mounted on the public trees only. /admin has its own shell and has no
 * business holding a customer's cart.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  // Read after mount, never during render: the server has no localStorage, and
  // a value read during the first client pass would not match the HTML.
  useEffect(() => {
    setLines(readCart());
    setReady(true);
  }, []);

  /*
   * Another tab is the same cart. Without this, adding something in one tab
   * and opening the cart in another shows a cart that is missing it, and the
   * one that writes last wins — which is how a customer loses a line they
   * definitely added.
   */
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'eg-cart-v1') setLines(readCart());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const commit = useCallback((next: CartLine[]) => {
    setLines(next);
    writeCart(next);
  }, []);

  const add = useCallback(
    (slug: string, planIndex: number) =>
      // Already there: the plan is replaced rather than a second line added.
      // Someone who picks a different plan and presses the button again means
      // "this one instead", not "both".
      setLines((prev) => {
        const next = prev.some((l) => l.slug === slug)
          ? prev.map((l) => (l.slug === slug ? { slug, planIndex } : l))
          : [...prev, { slug, planIndex }];
        writeCart(next);
        return next;
      }),
    [],
  );

  const setPlan = useCallback(
    (slug: string, planIndex: number) =>
      setLines((prev) => {
        const next = prev.map((l) => (l.slug === slug ? { slug, planIndex } : l));
        writeCart(next);
        return next;
      }),
    [],
  );

  const remove = useCallback(
    (slug: string) =>
      setLines((prev) => {
        const next = prev.filter((l) => l.slug !== slug);
        writeCart(next);
        return next;
      }),
    [],
  );

  const clear = useCallback(() => commit([]), [commit]);

  const resolved = useMemo(() => resolveLines(lines), [lines]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      resolved,
      // Counted on the resolved lines, so the badge never promises a line the
      // cart page will drop for a product that left the catalogue.
      count: resolved.length,
      ready,
      add,
      setPlan,
      remove,
      clear,
      has: (slug: string) => lines.some((l) => l.slug === slug),
    }),
    [lines, resolved, ready, add, setPlan, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
