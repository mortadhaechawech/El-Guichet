'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { checkWriteAccess, type Identity } from '@/lib/github';

type Status = 'checking' | 'anonymous' | 'signed-in' | 'rejected';

type Ctx = {
  status: Status;
  identity: Identity | null;
  /** True only when GitHub has confirmed this session may push to the repository. */
  canWrite: boolean;
  error: string | null;
  /** Unix seconds the session runs out. */
  expiresAt: number | null;
  /** False when the deployment has no GitHub App configured yet. */
  oauthReady: boolean;
  /** Which environment variables are missing, when it is not configured. */
  missingConfig: string[];
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Ctx | null>(null);

type SessionReply = {
  signedIn?: boolean;
  configured?: boolean;
  missing?: string[];
  login?: string;
  expiresAt?: number;
};

/**
 * Sign-in state for the admin.
 *
 * One way in: the OAuth session cookie, read through /api/auth/session. The
 * cookie is HttpOnly, so nothing here ever sees the GitHub token; GitHub
 * calls go through /api/gh, which adds it server-side.
 *
 * This never blocks the interface. Signed out the admin still opens, showing
 * the catalogue snapshot built into the page; it only says whether writes are
 * possible, and every editing control reads `canWrite`.
 */
export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('checking');
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [canWrite, setCanWrite] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [oauthReady, setOauthReady] = useState(true);
  const [missingConfig, setMissingConfig] = useState<string[]>([]);

  const clear = useCallback((next: Status) => {
    setStatus(next);
    setIdentity(null);
    setCanWrite(false);
    setExpiresAt(null);
  }, []);

  const verify = useCallback(async () => {
    let reply: SessionReply;
    try {
      const res = await fetch('/api/auth/session/', { cache: 'no-store' });
      reply = (await res.json()) as SessionReply;
    } catch {
      // No endpoint at all: an older deployment, or the network is down.
      setOauthReady(false);
      clear('anonymous');
      return;
    }

    setOauthReady(reply.configured !== false);
    setMissingConfig(reply.missing ?? []);

    if (!reply.signedIn) {
      clear('anonymous');
      return;
    }

    try {
      const write = await checkWriteAccess();
      setIdentity({ login: reply.login ?? 'inconnu', name: reply.login ?? null });
      setCanWrite(write);
      setExpiresAt(reply.expiresAt ?? null);
      setStatus('signed-in');
      setError(
        write
          ? null
          : "Cette connexion n'a pas le droit d'écrire dans le dépôt. Vérifiez que l'application GitHub est installée sur El-Guichet avec « Contents : Read and write ».",
      );
    } catch (err) {
      clear('rejected');
      setError(err instanceof Error ? err.message : 'Connexion refusée par GitHub.');
    }
  }, [clear]);

  // Runs once on mount: `fetch` cannot run while the page is prerendered.
  useEffect(() => {
    void verify();
  }, [verify]);

  const signOut = useCallback(async () => {
    try {
      await fetch('/api/auth/logout/', { method: 'POST', cache: 'no-store' });
    } catch {
      /* already gone, or offline: the local state is cleared either way */
    }
    setError(null);
    clear('anonymous');
  }, [clear]);

  const value = useMemo<Ctx>(
    () => ({
      status,
      identity,
      canWrite,
      error,
      expiresAt,
      oauthReady,
      missingConfig,
      signOut,
    }),
    [status, identity, canWrite, error, expiresAt, oauthReady, missingConfig, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAdminAuth(): Ctx {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside <AdminAuthProvider>');
  return ctx;
}
