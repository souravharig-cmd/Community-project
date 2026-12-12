import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../services/firebase';

const AuthContext = createContext(null);

const DEMO_USERS_KEY = 'greenconnect_demo_v1_users';
const DEMO_SESSION_KEY = 'greenconnect_demo_v1_session';

const INITIAL_DEMO_USERS = [
  {
    uid: 'demo-household-1',
    name: 'Aarav Sharma (Demo Household)',
    email: 'household@greenconnect.demo',
    role: 'user',
    householdType: 'Independent Home / Family',
    city: 'Pune',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
  {
    uid: 'demo-admin-1',
    name: 'Dr. Meera Nair (Demo Admin)',
    email: 'admin@greenconnect.demo',
    role: 'admin',
    householdType: 'Community Coordinator',
    city: 'Bengaluru',
    createdAt: '2026-12-01T08:00:00.000Z',
  },
];

function ensureDemoUsersSeeded() {
  try {
    const raw = localStorage.getItem(DEMO_USERS_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(INITIAL_DEMO_USERS));
      return INITIAL_DEMO_USERS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_DEMO_USERS;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) {
          setUser(null);
          setLoading(false);
          return;
        }
        try {
          const profileSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
          const profileData = profileSnap.exists() ? profileSnap.data() : {};
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: profileData.name || firebaseUser.displayName || 'GreenConnect Member',
            role: profileData.role || 'user',
            householdType: profileData.householdType || 'Household',
            city: profileData.city || '',
            isDemo: false,
          });
        } catch (err) {
          console.error('Failed to fetch user profile from Firestore:', err);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || 'GreenConnect Member',
            role: 'user',
            isDemo: false,
          });
        } finally {
          setLoading(false);
        }
      });
      return () => unsubscribe();
    }

    // Demo Mode: restore local demo session if present
    ensureDemoUsersSeeded();
    try {
      const savedSession = localStorage.getItem(DEMO_SESSION_KEY);
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        setUser({ ...parsed, isDemo: true });
      }
    } catch {
      // Ignore malformed session
    }
    setLoading(false);
  }, []);

  async function register({ name, email, password, householdType, city }) {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (isFirebaseConfigured && auth && db) {
      const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await updateProfile(credential.user, { displayName: cleanName });
      const profile = {
        uid: credential.user.uid,
        name: cleanName,
        email: cleanEmail,
        role: 'user', // Always default to ordinary user; admin is assigned in Firestore console
        householdType: householdType || 'General Household',
        city: (city || '').trim(),
        createdAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'users', credential.user.uid), profile);
      const userObj = { ...profile, createdAt: new Date().toISOString(), isDemo: false };
      setUser(userObj);
      return userObj;
    }

    // Demo Mode local registration (never stores passwords)
    const users = ensureDemoUsersSeeded();
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error('A demo account with this email already exists.');
    }
    const newUser = {
      uid: `demo-user-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role: 'user',
      householdType: householdType || 'General Household',
      city: (city || '').trim(),
      createdAt: new Date().toISOString(),
      isDemo: true,
    };
    const updated = [...users, newUser];
    localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(updated));
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(newUser));
    setUser(newUser);
    return newUser;
  }

  async function login({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();

    if (isFirebaseConfigured && auth) {
      const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const profileSnap = await getDoc(doc(db, 'users', credential.user.uid));
      const profileData = profileSnap.exists() ? profileSnap.data() : {};
      const userObj = {
        uid: credential.user.uid,
        email: credential.user.email,
        name: profileData.name || credential.user.displayName || 'GreenConnect Member',
        role: profileData.role || 'user',
        householdType: profileData.householdType || 'Household',
        city: profileData.city || '',
        isDemo: false,
      };
      setUser(userObj);
      return userObj;
    }

    // Demo Mode login: matches existing demo user by email (password validated for format only, not stored)
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const users = ensureDemoUsersSeeded();
    const matched = users.find((u) => u.email === cleanEmail);
    if (!matched) {
      throw new Error(
        'No local demo account found for that email. Use one of the quick Demo Login buttons or Register a new demo account.'
      );
    }
    const sessionUser = { ...matched, isDemo: true };
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  }

  function loginAsDemoRole(role = 'user') {
    if (isFirebaseConfigured) {
      throw new Error('Demo quick login is disabled when live Firebase is connected.');
    }
    const users = ensureDemoUsersSeeded();
    const target = users.find((u) => u.role === role) || INITIAL_DEMO_USERS[0];
    const sessionUser = { ...target, isDemo: true };
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);
    return sessionUser;
  }

  async function logout() {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      setUser(null);
      return;
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    setUser(null);
  }

  async function resetPassword(email) {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) throw new Error('Enter your registered email address.');
    if (isFirebaseConfigured && auth) {
      await sendPasswordResetEmail(auth, cleanEmail);
      return {
        sent: true,
        message: 'Password reset link sent via Firebase Authentication. Check your inbox.',
      };
    }
    return {
      sent: false,
      message:
        'Password reset emails require Firebase Authentication. Configure Firebase credentials to enable email reset.',
    };
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isFirebaseConfigured,
    register,
    login,
    loginAsDemoRole,
    logout,
    resetPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
