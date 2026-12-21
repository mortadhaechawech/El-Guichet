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

type Ctx = {
  status: Status;
  identity: Identity | null;
  /** True only when GitHub has confirmed this token may push to the repository. */
  canWrite: boolean;
  error: string | null;
  signIn: (token: string) => Promise<void>;
  signOut: () => void;
};

const AuthContext = createContext<Ctx | null>(null);

/**
 * Sign-in state for the admin.
 *
 * The whole admin is readable signed out, because the repository is public —
 * only saving needs a token. So this never blocks the interface; it just says
 * whether writes are possible, and every editing control reads `canWrite`.
 *
 * The token lives in this browser's localStorage and goes to api.github.com
 * and nowhere else. It is never put into React state that gets serialised,
 * never logged, and never shown back on screen.
 */
export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('checking');
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [canWrite, setCanWrite] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const verify = useCallback(async () => {
    if (!getToken()) {
      setStatus('anonymous');
      setIdentity(null);
      setCanWrite(false);
      return;
    }
    try {
      const [me, write] = await Promise.all([whoAmI(), checkWriteAccess()]);
      setIdentity(me);
      setCanWrite(write);
      setStatus('signed-in');
      setError(
        write ? null : "Ce jeton n'a pas le droit d'écrire dans le dépôt. Recréez-le avec « Contents : Read and write ».",
      );
    } catch (err) {
      setStatus('rejected');
      setIdentity(null);
      setCanWrite(false);
      setError(err instanceof Error ? err.message : 'Jeton refusé.');
    }
  }, []);

  // Runs once on mount. `getToken` touches localStorage, so it cannot run
  // during the static export — only here, in the browser.
  useEffect(() => {
    void verify();
  }, [verify]);

  const signIn = useCallback(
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

  const signOut = useCallback(() => {
    clearToken();
    setIdentity(null);
    setCanWrite(false);
    setError(null);
    setStatus('anonymous');
  }, []);

  const value = useMemo<Ctx>(
    () => ({ status, identity, canWrite, error, signIn, signOut }),
    [status, identity, canWrite, error, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAdminAuth(): Ctx {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside <AdminAuthProvider>');
  return ctx;
}
