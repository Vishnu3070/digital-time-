// ============================================================
// ONBOARDING HOOK
// Persists sender profile in localStorage + Firestore (when
// available). Provides helpers for reading / writing profile.
// ============================================================
import { useState, useEffect } from "react";
import type { SenderProfile } from "../types";
export type { SenderProfile };

const KEY = "dtc_sender_profile";

function load(): SenderProfile | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SenderProfile) : null;
  } catch {
    return null;
  }
}

function save(p: SenderProfile) {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* noop */ }
}

export function useOnboarding() {
  const [profile, setProfile] = useState<SenderProfile | null>(null);
  const [loaded,  setLoaded]  = useState(false);

  useEffect(() => {
    setProfile(load());
    setLoaded(true);
  }, []);

  const saveProfile = (p: SenderProfile) => {
    save(p);
    setProfile(p);
  };

  const clearProfile = () => {
    try { localStorage.removeItem(KEY); } catch { /* noop */ }
    setProfile(null);
  };

  const isOnboarded = Boolean(profile?.fullName && profile?.email);

  return { profile, isOnboarded, loaded, saveProfile, clearProfile };
}
