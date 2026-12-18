import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '@/lib/firebase';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  isGuest: boolean;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isFirebaseReady: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  continueAsGuest: (name?: string) => void;
  logout: () => Promise<void>;
}

const GUEST_STORAGE_KEY = 'jsd_guest_user_v1';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapFirebaseUser(fbUser: User): AppUser {
  return {
    uid: fbUser.uid,
    email: fbUser.email || '',
    displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Student',
    photoURL: fbUser.photoURL,
    isGuest: false,
  };
}

function formatFirebaseAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try signing in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing.';
    case 'auth/network-request-failed':
      return 'Network error while contacting Firebase Authentication.';
    default:
      return error instanceof Error
        ? error.message
        : 'Authentication failed. Please try again.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      try {
        const savedGuest = localStorage.getItem(GUEST_STORAGE_KEY);
        if (savedGuest) {
          setUser(JSON.parse(savedGuest) as AppUser);
        }
      } catch {
        // ignore
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        setUser(mapFirebaseUser(fbUser));
      } else {
        try {
          const savedGuest = localStorage.getItem(GUEST_STORAGE_KEY);
          setUser(savedGuest ? (JSON.parse(savedGuest) as AppUser) : null);
        } catch {
          setUser(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signInWithEmail = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase Auth is not configured in .env yet. Use "Continue as Guest Student" or add VITE_FIREBASE_* variables.'
      );
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      localStorage.removeItem(GUEST_STORAGE_KEY);
      setUser(mapFirebaseUser(cred.user));
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const signUpWithEmail = async (name: string, email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase Auth is not configured in .env yet. Use "Continue as Guest Student" or add VITE_FIREBASE_* variables.'
      );
    }
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      localStorage.removeItem(GUEST_STORAGE_KEY);
      setUser({
        ...mapFirebaseUser(cred.user),
        displayName: name.trim() || cred.user.email?.split('@')[0] || 'Student',
      });
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const signInWithGoogle = async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      throw new Error(
        'Firebase Auth is not configured in .env yet. Use "Continue as Guest Student" or add VITE_FIREBASE_* variables.'
      );
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      localStorage.removeItem(GUEST_STORAGE_KEY);
      setUser(mapFirebaseUser(cred.user));
    } catch (err) {
      throw new Error(formatFirebaseAuthError(err));
    }
  };

  const continueAsGuest = (name = 'Student Explorer') => {
    const guest: AppUser = {
      uid: 'guest-local',
      email: 'student@local-workspace',
      displayName: name.trim() || 'Student Explorer',
      photoURL: null,
      isGuest: true,
    };
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guest));
    setUser(guest);
  };

  const logout = async () => {
    localStorage.removeItem(GUEST_STORAGE_KEY);
    if (isFirebaseConfigured && auth && auth.currentUser) {
      await signOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isFirebaseReady: isFirebaseConfigured,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        continueAsGuest,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
