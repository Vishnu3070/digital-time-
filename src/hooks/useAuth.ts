// ============================================================
// AUTH HOOK — Anonymous sign-in + Google upgrade
// ============================================================
import { useState, useEffect } from "react";
import {
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  linkWithCredential,
  signOut as fbSignOut,
  type User as FbUser,
} from "firebase/auth";
import { auth } from "../firebase/firebaseClient";
import type { User } from "../types";

function mapUser(u: FbUser | null): User | null {
  if (!u) return null;
  return {
    uid:         u.uid,
    displayName: u.displayName,
    email:       u.email,
    photoURL:    u.photoURL,
    isAnonymous: u.isAnonymous,
  };
}

export function useAuth() {
  const [user,    setUser]    = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        // No auto sign-in — user must explicitly sign in with Google
        setUser(null);
        setLoading(false);
      } else {
        setUser(mapUser(fbUser));
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const currentUser = auth.currentUser;
      if (currentUser?.isAnonymous) {
        // Upgrade anonymous → Google while preserving existing capsules
        const result = await signInWithPopup(auth, provider);
        const credential = GoogleAuthProvider.credentialFromResult(result);
        if (credential) {
          try {
            await linkWithCredential(currentUser, credential);
          } catch {
            // Already linked — just update
          }
        }
      } else {
        await signInWithPopup(auth, provider);
      }
    } catch (err) {
      console.error("Google sign-in failed:", err);
    }
  };

  const signOut = async () => {
    await fbSignOut(auth);
  };

  return { user, loading, signInWithGoogle, signOut };
}
