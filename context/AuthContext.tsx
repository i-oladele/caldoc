import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ACCOUNTS_AND_FEEDBACK } from '@/constants/features';
import { backend, type Profile, type User } from '@/services/backend';

interface AuthContextType {
  user: User | null;
  /** True until the saved session has been checked. */
  loading: boolean;
  /** False while accounts are kept on this device by the stand-in backend. */
  connected: boolean;
  signUp: (email: string, password: string, profile: Profile) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (profile: Profile) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** The signed-in user, if any. Accounts are optional: everything else works without one. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(ACCOUNTS_AND_FEEDBACK);

  useEffect(() => {
    if (!ACCOUNTS_AND_FEEDBACK) return;
    let cancelled = false;
    backend
      .currentUser()
      .then(current => {
        if (!cancelled) setUser(current);
      })
      .catch(() => {
        // An unreadable session just means starting signed out.
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string, profile: Profile) => {
    setUser(await backend.signUp(email, password, profile));
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setUser(await backend.signIn(email, password));
  }, []);

  const signOut = useCallback(async () => {
    await backend.signOut();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (profile: Profile) => {
    setUser(await backend.updateProfile(profile));
  }, []);

  const deleteAccount = useCallback(async () => {
    await backend.deleteAccount();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, connected: backend.connected, signUp, signIn, signOut, updateProfile, deleteAccount }),
    [user, loading, signUp, signIn, signOut, updateProfile, deleteAccount],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
