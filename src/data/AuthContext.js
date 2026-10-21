/* Sessão da conta: os ecrãs usam useAuth(). A origem das contas está em auth/. */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from './auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = ainda a ler

  useEffect(() => {
    let alive = true;
    auth.getSession()
      .then((s) => { if (alive) setSession(s); })
      .catch(() => { if (alive) setSession(null); });
    const unsubscribe = auth.onSessionChange((s) => setSession(s));
    return () => { alive = false; unsubscribe(); };
  }, []);

  const signOut = useCallback(() => auth.signOut().catch(() => setSession(null)), []);

  const value = useMemo(() => {
    const user = session ? {
      id: session.user.id,
      email: session.user.email,
      name: session.user.metadata?.name || session.user.email?.split('@')[0] || 'Agente',
    } : null;
    return {
      status: session === undefined ? 'loading' : session ? 'signedIn' : 'signedOut',
      user,
      signOut,
    };
  }, [session, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth() fora do AuthProvider');
  return value;
}
