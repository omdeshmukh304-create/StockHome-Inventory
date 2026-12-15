"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getFirebaseAuth,
  getFirebaseInitializationError,
  getMissingFirebaseEnv,
  isFirebaseConfigured,
} from "@/lib/firebase";
import {
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
} from "@/lib/firebase/auth";
import { toErrorMessage } from "@/lib/errors";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  configured: boolean;
  missingEnv: string[];
  initError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const missingEnv = getMissingFirebaseEnv();
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(configured);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) {
      return;
    }

    let active = true;
    let unsubscribe = () => {};

    try {
      unsubscribe = onAuthStateChanged(
        getFirebaseAuth(),
        (nextUser) => {
          if (!active) {
            return;
          }
          setUser(nextUser);
          setLoading(false);
          setInitError(null);
        },
        (error) => {
          if (!active) {
            return;
          }
          setUser(null);
          setLoading(false);
          setInitError(toErrorMessage(error));
        },
      );
    } catch (error) {
      const message = toErrorMessage(getFirebaseInitializationError() ?? error);
      const timer = window.setTimeout(() => {
        if (!active) {
          return;
        }
        setUser(null);
        setLoading(false);
        setInitError(message);
      }, 0);

      return () => {
        active = false;
        window.clearTimeout(timer);
      };
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, [configured]);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithEmail(email, password);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    await signUpWithEmail(email, password);
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      configured,
      missingEnv,
      initError,
      signIn,
      signUp,
      logout,
    }),
    [user, loading, configured, missingEnv, initError, signIn, signUp, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return value;
}
