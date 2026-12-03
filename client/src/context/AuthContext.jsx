import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";
import { auth, googleProvider } from "../config/firebase";
import api from "../config/api";

const AuthContext = createContext(null);

// Session timeout limit: 4 hours (change multiplier to adjust hours)
const SESSION_DURATION_MS = 4 * 60 * 60 * 1000;
const SESSION_EXPIRY_KEY = "studio_session_expires_at";

const setSessionExpiry = () => {
  localStorage.setItem(
    SESSION_EXPIRY_KEY,
    String(Date.now() + SESSION_DURATION_MS)
  );
};

const clearSessionExpiry = () => {
  localStorage.removeItem(SESSION_EXPIRY_KEY);
};

const isSessionExpired = () => {
  const raw = localStorage.getItem(SESSION_EXPIRY_KEY);
  if (!raw) return true;
  return Date.now() > Number(raw);
};

export const AuthProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [integrations, setIntegrations] = useState({
    google: { connected: false, email: "" },
    instagram: { connected: false, username: "" },
    linkedin: { connected: false, name: "", enabled: true },
  });
  const [loading, setLoading] = useState(true);

  const refreshAccountData = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const [walletRes, oauthRes] = await Promise.all([
        api.get("/wallet"),
        api.get("/oauth/status"),
      ]);
      setProfile(walletRes.data.user);
      setIntegrations(oauthRes.data);
    } catch (error) {
      console.error("Failed to sync account data:", error.message);
    }
  }, []);

  useEffect(() => {
    let expiryTimer = null;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (expiryTimer) {
        clearTimeout(expiryTimer);
        expiryTimer = null;
      }

      if (user) {
        // Check if the session expired while the browser/laptop was closed
        if (isSessionExpired()) {
          clearSessionExpiry();
          await signOut(auth);
          setFirebaseUser(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        setFirebaseUser(user);
        await refreshAccountData();

        // Schedule auto-logout for the remaining time in this session
        const remainingMs =
          Number(localStorage.getItem(SESSION_EXPIRY_KEY)) - Date.now();
        expiryTimer = setTimeout(async () => {
          clearSessionExpiry();
          await signOut(auth);
        }, Math.max(remainingMs, 0));
      } else {
        clearSessionExpiry();
        setFirebaseUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      if (expiryTimer) clearTimeout(expiryTimer);
      unsubscribe();
    };
  }, [refreshAccountData]);

  const loginWithGoogle = async () => {
    setSessionExpiry();
    try {
      return await signInWithPopup(auth, googleProvider);
    } catch (error) {
      clearSessionExpiry();
      throw error;
    }
  };

  const loginWithEmail = async (email, password) => {
    setSessionExpiry();
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      clearSessionExpiry();
      throw error;
    }
  };

  const signupWithEmail = async (name, email, password) => {
    setSessionExpiry();
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name?.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      return cred;
    } catch (error) {
      clearSessionExpiry();
      throw error;
    }
  };

  const logout = async () => {
    clearSessionExpiry();
    await signOut(auth);
  };

  const updateCredits = (newCredits) => {
    setProfile((prev) => (prev ? { ...prev, credits: newCredits } : prev));
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        integrations,
        loading,
        refreshAccountData,
        updateCredits,
        loginWithGoogle,
        loginWithEmail,
        signupWithEmail,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);