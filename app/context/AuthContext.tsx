'use client';

import { executePublicCaptcha } from '@/lib/security/useRecaptchaV3';
import { buildFacebookLeadMeta } from '@/lib/marketing/facebookLeadMeta';
import { trackRegistrationConversion } from '@/lib/marketing/facebookEvents';
import type React from 'react';
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  getSafeLoginRedirect,
  shouldHydrateAuthPath,
  POST_AUTH_REDIRECT_KEY,
  POST_LOGOUT_REDIRECT_KEY,
} from '@/lib/auth/loginRedirect';

interface User {
  pidUser: string;
  userEmail: string;
  userFirstname?: string;
  userLastname?: string;
  userPhone?: string;
  phone?: string;
  email?: string;
  name?: string;
  userImage: string;
  userStatus: string;
}

export type RegisterStoreResponse = {
  statusx: 'SUCCESS' | 'FAILED_VALIDATION' | 'FAILED';
  message: string;
};

interface AuthContextType {
  user: User | null;
  login: (
    userEmail: string,
    userPassword: string,
    recaptchaToken?: string,
    rememberMe?: boolean,
  ) => Promise<void>;
  loginWithGoogle: (credential: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (
    userEmail: string,
    userPassword: string,
    userFirstname?: string,
  ) => Promise<void>;
  register_store: (
    userFirstname?: string,
    userLastname?: string,
    userEmail?: string,
    userPhone?: string,
    userPassword?: string,
    confirmPassword?: string,
    userAffiliateRef?: string,
  ) => Promise<RegisterStoreResponse>;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const needsAuth = shouldHydrateAuthPath(pathname);
  const authCheck = useRef<Promise<boolean> | null>(null);
  const authVersion = useRef(0);
  const lastAuthCheck = useRef(0);
  //////////////////////////////////// CHECK AUTH
  const checkAuth = useCallback((): Promise<boolean> => {
    if (authCheck.current) return authCheck.current;
    const version = authVersion.current;
    const request = (async () => {
      try {
        const res = await fetch('/api/auth/me', {
          headers: {
            'Cache-Control': 'no-cache',
          },
        });
        if (version !== authVersion.current) return false;
        if (!res.ok) {
          if (res.status === 401 || res.status === 403) setUser(null);
          return false;
        }
        const data = await res.json();
        if (version !== authVersion.current) return false;
        lastAuthCheck.current = Date.now();
        if (data.user) {
          setUser(data.user);
          return true;
        } else {
          setUser(null);
          return false;
        }
      } catch (error) {
        if (version !== authVersion.current) return false;
        console.error('Error checking auth:', error);
        return false;
      }
    })().finally(() => {
      if (authCheck.current === request) authCheck.current = null;
    });
    authCheck.current = request;
    return request;
  }, []);

  //////////////////////////////////// RUN AUTH-CHECK
  useEffect(() => {
    if (!needsAuth) {
      authVersion.current += 1;
      authCheck.current = null;
      setUser(null);
      return;
    }

    void checkAuth();
    // Navigation within the dashboard keeps the same session. Revalidate on
    // return to the tab; every data endpoint still verifies its own session.
    const revalidate = () => {
      if (
        document.visibilityState === 'visible' &&
        Date.now() - lastAuthCheck.current >= 60_000
      ) {
        void checkAuth();
      }
    };
    window.addEventListener('focus', revalidate);
    document.addEventListener('visibilitychange', revalidate);
    return () => {
      window.removeEventListener('focus', revalidate);
      document.removeEventListener('visibilitychange', revalidate);
    };
  }, [needsAuth, checkAuth]);

  //////////////////////////////////// LOGIN
  const login = async (
    userEmail: string,
    userPassword: string,
    recaptchaToken?: string,
    rememberMe?: boolean,
  ) => {
    const searchParams =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const nextParam = searchParams?.get('next') || '';
    const storedNextPath =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(POST_AUTH_REDIRECT_KEY) || ''
        : '';
    const redirectCandidate = nextParam || storedNextPath;
    const safeNextPath = getSafeLoginRedirect(redirectCandidate);

    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userEmail,
        userPassword,
        recaptchaToken,
        rememberMe: rememberMe === true,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      authVersion.current += 1;
      authCheck.current = null;
      setUser(data.user);

      if (data.statusx === 'MIGRATION_REQUIRED' || data.statusx === 'RESET') {
        router.push('/auth/welcome-reset-password?email=' + userEmail);
      } else if (data.statusx === 'NOT_VERIFIED') {
        const activationParams = new URLSearchParams({
          email: userEmail,
          next: safeNextPath,
        });
        router.push(
          `/auth/account-not-activated?${activationParams.toString()}`,
        );
      } else if (data.statusx == 'USER_DOES_NOT_EXIST') {
        throw new Error(data.message);
      } else if (data.statusx == 'SUCCESS') {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(POST_LOGOUT_REDIRECT_KEY);
          window.localStorage.removeItem(POST_AUTH_REDIRECT_KEY);
        }
        router.replace(safeNextPath);
      } else {
        throw new Error(data.message);
      }
    } else {
      throw new Error(data.message);
    }
  };

  const loginWithGoogle = async (credential: string) => {
    const searchParams =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    const nextParam = searchParams?.get('next') || '';
    const storedNextPath =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(POST_AUTH_REDIRECT_KEY) || ''
        : '';
    const redirectCandidate = nextParam || storedNextPath;
    const safeNextPath = getSafeLoginRedirect(redirectCandidate);

    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });
    const data = await res.json();

    if (!res.ok || data.statusx !== 'SUCCESS') {
      throw new Error(data.message || 'Google sign-in failed.');
    }

    authVersion.current += 1;
    authCheck.current = null;
    setUser(data.user);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(POST_LOGOUT_REDIRECT_KEY);
      window.localStorage.removeItem(POST_AUTH_REDIRECT_KEY);
    }
    router.replace(safeNextPath);
  };

  /////////////////////////////////// LOGOUT
  const logout = async () => {
    authVersion.current += 1;
    authCheck.current = null;
    setUser(null);
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(POST_LOGOUT_REDIRECT_KEY);
      window.localStorage.removeItem(POST_AUTH_REDIRECT_KEY);
    }
    router.push('/auth/login');
  };

  /////////////////////////////////// REGISTRATION
  const register = async (
    userEmail: string,
    userPassword: string,
    userFirstname?: string,
  ) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recaptchaToken: await executePublicCaptcha('register'),
        email: userEmail,
        password: userPassword,
        confirmPassword: userPassword,
        userFirstname,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      authVersion.current += 1;
      authCheck.current = null;
      setUser(data.user);
      router.push('/dashboard');
    } else {
      throw new Error(data.message);
    }
  };

  /////////////////////////////////// REGISTRATION STORE
  const register_store = async (
    userFirstname?: string,
    userLastname?: string,
    userEmail?: string,
    userPhone?: string,
    userPassword?: string,
    confirmPassword?: string,
    userAffiliateRef?: string,
  ) => {
    const res = await fetch('/api/auth/register-store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recaptchaToken: await executePublicCaptcha('register'),
        facebookAttribution: buildFacebookLeadMeta(),
        userFirstname,
        userLastname,
        userEmail,
        userPhone,
        userPassword,
        confirmPassword,
        userAffiliateRef,
      }),
    });

    const data = (await res.json()) as RegisterStoreResponse;

    if (res.ok) {
      //setUser(data.user);
      //router.push('/dashboard');
      if (data.statusx === 'SUCCESS') {
        trackRegistrationConversion(
          (
            data as {
              registrationConversion?: { eventId: string; method: string };
            }
          ).registrationConversion,
        );
        //router.push('/auth/account-creation-success');
        return data;
      } else if (data.statusx === 'FAILED_VALIDATION') {
        //router.push('/auth/signup');
        return data;
      } else if (data.statusx == 'FAILED') {
        throw new Error(data.message);
      }
      throw new Error(data.message || 'Registration failed.');
    } else {
      throw new Error(data.message);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginWithGoogle,
        logout,
        register,
        register_store,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
