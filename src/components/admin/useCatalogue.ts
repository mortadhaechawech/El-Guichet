'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { allProducts, type Product } from '@/lib/catalog';
import { listProducts, type StoredProduct } from '@/lib/github';
import { useAdminAuth } from './AdminAuth';

export type CatalogueSource = 'github' | 'bundle';

export type Notice = { severity: 'info' | 'warning'; message: string };

export type CatalogueState = {
  items: StoredProduct[];
  loading: boolean;
  /** 'github' is the live branch; 'bundle' is the snapshot from the last deploy. */
  source: CatalogueSource;
  /** Why the snapshot is being shown, when it is. */
  notice: Notice | null;
  reload: () => void;
  /** Drops a product from the list at once, before the re-read comes back. */
  removeLocal: (slug: string) => void;
};

/**
 * The product catalogue as the admin sees it.
 *
 * Signed in — with the GitHub button or with the fallback token — it is read
 * from the `main` branch, so a change saved a minute ago is visible before
 * Vercel has finished redeploying. With the button the request carries no
 * token: it goes through /api/gh, which adds one server-side.
 *
 * Signed out it deliberately does not call GitHub at all. Reading the branch
 * costs one request per product, and GitHub allows an anonymous client 60 an
 * hour — three page loads would spend the lot and leave the Historique page
 * broken too. The snapshot compiled into this page is free, instant, and only
 * as stale as the last deploy, which is exactly what a signed-out visitor can
 * act on anyway.
 *
 * Snapshot products carry no blob sha, which is what `saveProduct` needs to
 * update a file. The editor refuses to save in that state rather than create a
 * conflicting commit.
 */
export function useCatalogue(): CatalogueState {
  // Signing in or out changes where the list comes from, so it is re-read.
  const { status } = useAdminAuth();
  const [items, setItems] = useState<StoredProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<CatalogueSource>('bundle');
  const [notice, setNotice] = useState<Notice | null>(null);
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  // Slugs this session has deleted. GitHub confirms a delete commit before it
  // is guaranteed to be gone from a directory listing, so a reload fired right
  // after can hand back the file we just removed and put the row back. These
  // stay filtered out until a listing comes back that no longer has them.
  const deleted = useRef<Set<string>>(new Set());

  const removeLocal = useCallback((slug: string) => {
    deleted.current.add(slug);
    setItems((prev) => prev.filter((item) => item.product.slug !== slug));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const snapshot = (): StoredProduct[] =>
      [...allProducts]
        .sort((a: Product, b: Product) => a.order - b.order || a.name.fr.localeCompare(b.name.fr, 'fr'))
        .map((product) => ({ product, sha: '' }));

    if (status === 'checking') return;

    if (status !== 'signed-in') {
      setItems(snapshot());
      setSource('bundle');
      setNotice({
        severity: 'info',
        message:
          'Liste de la dernière version mise en ligne. Connectez-vous pour lire la version en direct depuis GitHub et pouvoir enregistrer.',
      });
      setLoading(false);
      return;
    }

    listProducts()
      .then((live) => {
        if (cancelled) return;
        const stillThere = new Set(live.map((item) => item.product.slug));
        // Once the branch agrees a slug is gone, stop filtering it: the name is
        // free again, and a product re-created under it must show up.
        for (const slug of deleted.current) {
          if (!stillThere.has(slug)) deleted.current.delete(slug);
        }
        setItems(deleted.current.size ? live.filter((item) => !deleted.current.has(item.product.slug)) : live);
        setSource('github');
        setNotice(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setItems(snapshot());
        setSource('bundle');
        setNotice({
          severity: 'warning',
          message: `${err instanceof Error ? err.message : 'GitHub est injoignable.'} Affichage de la dernière version mise en ligne ; les modifications sont impossibles tant que la liste n'est pas relue.`,
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [nonce, status]);

  return { items, loading, source, notice, reload, removeLocal };
}
