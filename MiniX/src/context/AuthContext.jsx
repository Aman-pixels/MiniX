// src/context/AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from "react";
import axios from "axios";
import API_BASE_URL from "../config";
import { auth, firebaseConfigured } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile as firebaseUpdateProfile,
  updatePassword as firebaseUpdatePassword,
} from "firebase/auth";

const AuthContext = createContext();

const DEMO_STORAGE_KEY = "minix_demo_user";

const normalizeUser = (u) => {
  if (!u) return null;
  return {
    id: u.id || u._id || u.uid,
    uid: u.uid || u.id || u._id,
    name: u.name || u.displayName || "User",
    email: u.email,
    photoURL: u.photoURL || null,
    isAdmin: Boolean(u.isAdmin),
    isDemo: Boolean(u.isDemo),
  };
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  axios.defaults.baseURL = API_BASE_URL;

  const restoreExpressSession = async () => {
    try {
      const { data } = await axios.get("/api/auth/me", { withCredentials: true });
      if (data?.user) {
        setUser(normalizeUser(data.user));
        return true;
      }
    } catch {
      // Not authenticated via Express cookie
    }
    try {
      const savedDemo = localStorage.getItem(DEMO_STORAGE_KEY);
      if (savedDemo) {
        setUser(normalizeUser(JSON.parse(savedDemo)));
        return true;
      }
    } catch {
      // Ignore invalid localStorage
    }
    setUser(null);
    return false;
  };

  // Auto fetch user on page refresh via Firebase or Express session cookie
  useEffect(() => {
    if (!auth) {
      restoreExpressSession().finally(() => setLoading(false));
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          const idToken = await currentUser.getIdToken();
          await axios.post("/api/auth/firebase", { idToken }, { withCredentials: true });
        } catch (err) {
          console.error("Backend auth sync failed:", err);
        }

        setUser({
          uid: currentUser.uid,
          name: currentUser.displayName || "User",
          email: currentUser.email,
          photoURL: currentUser.photoURL,
        });
      } else {
        // Check if user is logged in via Express JWT cookie
        await restoreExpressSession();
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Register (Firebase primary when configured, Express /api/auth/register fallback)
  const registerUser = async (name, email, password) => {
    if (firebaseConfigured && auth) {
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await firebaseUpdateProfile(userCredential.user, { displayName: name });
        const normalized = normalizeUser({
          uid: userCredential.user.uid,
          name,
          email,
          photoURL: userCredential.user.photoURL,
        });
        setUser(normalized);
        return userCredential.user;
      } catch (firebaseErr) {
        const fallbackCodes = [
          "auth/operation-not-allowed",
          "auth/unauthorized-domain",
          "auth/network-request-failed",
          "auth/invalid-api-key",
        ];
        if (!fallbackCodes.includes(firebaseErr?.code)) {
          throw firebaseErr;
        }
      }
    }

    const { data } = await axios.post(
      "/api/auth/register",
      { name, email, password },
      { withCredentials: true }
    );
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return normalized;
  };

  // Login (Firebase primary when configured, Express /api/auth/login fallback)
  const loginUser = async (email, password) => {
    if (firebaseConfigured && auth) {
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        return userCredential.user;
      } catch (firebaseErr) {
        // Fallback to Express login if user was registered in MongoDB or Firebase isn't usable on this domain
        try {
          const { data } = await axios.post(
            "/api/auth/login",
            { email, password },
            { withCredentials: true }
          );
          const normalized = normalizeUser(data.user);
          setUser(normalized);
          return normalized;
        } catch (expressErr) {
          // Prefer Express message if it's a credential error and Firebase wasn't configured for this user
          if (expressErr?.response?.data?.message && firebaseErr?.code !== "auth/wrong-password") {
            throw firebaseErr;
          }
          throw firebaseErr;
        }
      }
    }

    const { data } = await axios.post(
      "/api/auth/login",
      { email, password },
      { withCredentials: true }
    );
    const normalized = normalizeUser(data.user);
    setUser(normalized);
    return normalized;
  };

  // Demo Login (instant local session for demoing cart, wishlist, and checkout)
  const loginDemo = () => {
    const demoUser = normalizeUser({
      id: "demo-user-001",
      uid: "demo-user-001",
      name: "Demo User",
      email: "demo@minix.store",
      isDemo: true,
    });
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    return demoUser;
  };

  // Google Login
  const loginWithGoogle = async () => {
    if (!firebaseConfigured || !auth) {
      throw new Error("Google sign-in is not configured for this deployment. Please use email & password.");
    }
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    return userCredential.user;
  };

  // Update profile
  const updateProfile = async (name) => {
    if (auth?.currentUser) {
      await firebaseUpdateProfile(auth.currentUser, { displayName: name });
      setUser((prev) => ({ ...prev, name }));
      return auth.currentUser;
    }
    setUser((prev) => (prev ? { ...prev, name } : prev));
  };

  // Update password
  const updatePassword = async (oldPassword, newPassword) => {
    if (auth?.currentUser) {
      await firebaseUpdatePassword(auth.currentUser, newPassword);
    }
  };

  // Logout
  const logoutUser = async () => {
    if (auth) await signOut(auth).catch(() => null);
    await axios.post("/api/auth/logout", {}, { withCredentials: true }).catch(() => null);
    localStorage.removeItem("user");
    localStorage.removeItem(DEMO_STORAGE_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        registerUser,
        loginUser,
        loginDemo,
        loginWithGoogle,
        logoutUser,
        updateProfile,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
