import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { seedInitialNetworkData } from '../lib/logisticsService';
import {
  DEFAULT_SITE_CONFIG,
  FIELD_LIMITS,
  sanitizeStr,
  ServiceAdvisory,
  SiteConfig,
  UserProfile,
  UserRole,
} from '../types/logistics';

interface FirebaseContextValue {
  user: User | null;
  userProfile: UserProfile | null;
  role: UserRole | 'guest';
  isStaff: boolean;
  isAdmin: boolean;
  isSuspended: boolean;
  authReady: boolean;
  siteConfig: SiteConfig;
  advisories: ServiceAdvisory[];
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole | 'guest'>('guest');
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [advisories, setAdvisories] = useState<ServiceAdvisory[]>([]);

  // Sync document title, metadata, and CSS custom brand colors with live SiteConfig
  useEffect(() => {
    document.title = `${siteConfig.companyName} | ${siteConfig.expressLabel}, Tracking & Supply Chain`;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute(
        'content',
        `${siteConfig.companyName} — ${siteConfig.heroSubheadline}`
      );
    }
    document.documentElement.style.setProperty('--brand-primary', siteConfig.primaryColor);
    document.documentElement.style.setProperty('--brand-accent', siteConfig.accentColor);
  }, [siteConfig]);

  // Public listeners for global site config and active advisories
  useEffect(() => {
    const unsubConfig = onSnapshot(
      doc(db, 'siteConfig', 'global'),
      (snap) => {
        if (snap.exists()) {
          setSiteConfig({
            ...DEFAULT_SITE_CONFIG,
            ...(snap.data() as Partial<SiteConfig>),
          });
        }
      },
      (error) => {
        console.warn('Site config listener notice:', error.message);
      }
    );

    const advisoriesQuery = query(
      collection(db, 'advisories'),
      where('active', '==', true)
    );
    const unsubAdvisories = onSnapshot(
      advisoriesQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ServiceAdvisory, 'id'>),
        }));
        setAdvisories(list);
      },
      (error) => {
        console.warn('Advisories listener notice:', error.message);
      }
    );

    return () => {
      unsubConfig();
      unsubAdvisories();
    };
  }, []);

  // Auth listener & user profile/role synchronization
  useEffect(() => {
    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      setUser(firebaseUser);

      if (!firebaseUser) {
        setUserProfile(null);
        setRole('guest');
        setAuthReady(true);
        return;
      }

      const isBootstrappedAdmin =
        firebaseUser.emailVerified &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

      try {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const snap = await getDoc(userRef);

        if (!snap.exists()) {
          const initialRole: UserRole = isBootstrappedAdmin ? 'admin' : 'customer';
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: sanitizeStr(firebaseUser.email || 'user@logistics.internal', FIELD_LIMITS.emailMax),
            displayName: sanitizeStr(
              firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Account User',
              FIELD_LIMITS.displayNameMax
            ),
            role: initialRole,
            status: 'active',
            hubCode: isBootstrappedAdmin ? 'CVG-US-01' : 'UNASSIGNED',
            department: isBootstrappedAdmin ? 'Global Control Tower' : 'Shipper Account',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);

          if (isBootstrappedAdmin) {
            await setDoc(doc(db, 'admins', firebaseUser.uid), {
              uid: firebaseUser.uid,
              email: newProfile.email,
              grantedBy: firebaseUser.uid,
              createdAt: serverTimestamp(),
            });
          }
        }

        if (isBootstrappedAdmin) {
          await seedInitialNetworkData(false);
        }

        unsubProfile = onSnapshot(
          userRef,
          async (profileSnap) => {
            if (profileSnap.exists()) {
              const data = profileSnap.data() as UserProfile;
              setUserProfile(data);
              if (isBootstrappedAdmin) {
                setRole('admin');
              } else {
                try {
                  const [adminSnap, opSnap] = await Promise.all([
                    getDoc(doc(db, 'admins', firebaseUser.uid)),
                    getDoc(doc(db, 'operators', firebaseUser.uid)),
                  ]);
                  if (adminSnap.exists()) {
                    setRole('admin');
                  } else if (opSnap.exists()) {
                    setRole('operator');
                  } else {
                    setRole('customer');
                  }
                } catch {
                  setRole('customer');
                }
              }
            }
            setAuthReady(true);
          },
          (error) => {
            handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
          }
        );
      } catch (error) {
        console.error('Auth profile sync error:', error);
        setAuthReady(true);
      }
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in with Google.';
      setAuthError(msg);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const isSuspended = userProfile?.status === 'suspended';
  const isAdmin = role === 'admin' && !isSuspended;
  const isStaff = (role === 'admin' || role === 'operator') && !isSuspended;

  return (
    <FirebaseContext.Provider
      value={{
        user,
        userProfile,
        role,
        isStaff,
        isAdmin,
        isSuspended,
        authReady,
        siteConfig,
        advisories,
        authError,
        signInWithGoogle,
        signOutUser,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}
