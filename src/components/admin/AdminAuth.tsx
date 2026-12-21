'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  TOKEN_PATTERN,
  checkWriteAccess,
  clearToken,
  getToken,
  setToken as persistToken,
  whoAmI,
  type Identity,
} from '@/lib/github';

type Status = 'checking' | 'anonymous' | 'signed-in' | 'rejected';

/** How the current session was obtained. */
export type AuthMethod = 'session' | 'token' | null;

type Ctx = {
  status: Status;
  identity: Identity | null;
  /** True only when GitHub has confirmed this session may push to the repository. */
  canWrite: boolean;
  error: string | null;
  method: AuthMethod;
  /** Unix seconds the session runs out, for the OAuth session only. */
  expiresAt: number | null;
  /** False when the deployment has no GitHub App configured yet. */
  oauthReady: boolean;
  /** Which environment variables are missing, when it is not configured. */
  missingConfig: string[];
  signInWithToken: (token: string) => Promise<void>;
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
 * Two ways in, checked in this order:
 *
 *  1. A pasted token in localStorage — the old way, kept as a fallback and
 *     reachable at /admin/?jeton=1. It wins when present, so the fallback
 *     still works after the button exists.
 *  2. The OAuth session cookie, read through /api/auth/session. The cookie is
 *     HttpOnly, so nothing here ever sees the GitHub token; GitHub calls go
 *     through /api/gh, which adds it server-side.
 *
 * The whole admin stays readable with neither, because the repository is
 * public. This never blocks the interface; it only says whether writes are
 * possible, and every editing control reads `canWrite`.
 */
export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('checking');
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [canWrite, setCanWrite] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState<AuthMethod>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [oauthReady, setOauthReady] = useState(true);
  const [missingConfig, setMissingConfig] = useState<string[]>([]);

  const clear = useCallback((next: Status) => {
    setStatus(next);
    setIdentity(null);
    setCanWrite(false);
    setMethod(null);
    setExpiresAt(null);
  }, []);

  const verify = useCallback(async () => {
    // 1. The pasted-token fallback takes precedence when one is stored.
    if (getToken()) {
      try {
        const [me, write] = await Promise.all([whoAmI(), checkWriteAccess()]);
        setIdentity(me);
        setCanWrite(write);
        setMethod('token');
        setExpiresAt(null);
        setStatus('signed-in');
        setError(
          write
            ? null
            : "Ce jeton n'a pas le droit d'écrire dans le dépôt. Recréez-le avec « Contents : Read and write ».",
        );
      } catch (err) {
        clear('rejected');
        setError(err instanceof Error ? err.message : 'Jeton refusé.');
      }
      return;
    }

    // 2. Otherwise, the OAuth session cookie.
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
      setMethod('session');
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

  // Runs once on mount. `getToken` touches localStorage, so it cannot run
  // while the page is being prerendered — only here, in the browser.
  useEffect(() => {
    void verify();
  }, [verify]);

  const signInWithToken = useCallback(
    async (token: string) => {
      const trimmed = token.trim();
      if (!TOKEN_PATTERN.test(trimmed)) {
        setError(
          "Ce n'est pas un jeton GitHub. Un jeton commence par « github_pat_ » (jeton fin) ou « ghp_ » (jeton classique).",
        );
        setStatus('rejected');
        return;
      }
      setStatus('checking');
      setError(null);
      persistToken(trimmed);
      await verify();
    },
    [verify],
  );

  const signOut = useCallback(async () => {
    clearToken();
    // Ends the cookie session too, so one "Se déconnecter" does what it says
    // whichever way the owner came in.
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
      method,
      expiresAt,
      oauthReady,
      missingConfig,
      signInWithToken,
      signOut,
    }),
    [status, identity, canWrite, error, method, expiresAt, oauthReady, missingConfig, signInWithToken, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAdminAuth(): Ctx {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside <AdminAuthProvider>');
  return ctx;
}
