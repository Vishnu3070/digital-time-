// ============================================================
// DIGITAL TIME CAPSULE — App Root
// Full routing tree:
//   /          → SplashPage   (grand entrance)
//   /login     → LoginPage    (auth gateway)
//   /onboarding→ OnboardingPage (sender profile)
//   /create    → CreateCapsule (the form)
//   /dashboard → Dashboard    (my capsules)
//   /settings  → SettingsPage (profile management)
//   /open/:id  → CapsulePage
// ============================================================
import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import { useOnboarding } from "./hooks/useOnboarding";
import AuthBar from "./components/AuthBar";
import SplashScreen from "./pages/SplashPage";
import LoginPage from "./pages/LoginPage";
import OnboardingPage from "./pages/OnboardingPage";
import CreateCapsule from "./pages/CreateCapsule";
import Dashboard from "./pages/Dashboard";
import CapsulePage from "./pages/CapsulePage";
import SettingsPage from "./pages/SettingsPage";
import { WaxSeal } from "./components/Icons";
import type { SenderProfile } from "./hooks/useOnboarding";

/* ─────────────────────────────────────────────────────────────
   AMBIENT FLOATING ORBS — shared across all views
   ───────────────────────────────────────────────────────────── */
const ORB_CONFIG = [
  { l: "10%", t: "14%", w: 180, d: "0s", dur: "8s", o: 0.058 },
  { l: "76%", t: "24%", w: 240, d: "1.3s", dur: "10.2s", o: 0.038 },
  { l: "28%", t: "60%", w: 155, d: "2.6s", dur: "12.4s", o: 0.048 },
  { l: "84%", t: "70%", w: 200, d: "3.9s", dur: "14.6s", o: 0.032 },
  { l: "50%", t: "38%", w: 140, d: "5.2s", dur: "16.8s", o: 0.065 },
  { l: "20%", t: "84%", w: 220, d: "6.5s", dur: "19s", o: 0.038 },
];

const AmbientOrbs: React.FC = () => (
  <div
    className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
    style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" }}
    aria-hidden="true"
  >
    {ORB_CONFIG.map((o, i) => (
      <div key={i} style={{
        position: "absolute",
        left: o.l, top: o.t,
        width: o.w, height: o.w,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(201,168,76,0.85), transparent 70%)",
        filter: "blur(62px)",
        opacity: o.o,
        animation: `orbFloat ${o.dur} linear infinite`,
        animationDelay: o.d,
      }} />
    ))}
  </div>
);

/* ─────────────────────────────────────────────────────────────
   APP FOOTER
   ───────────────────────────────────────────────────────────── */
const AppFooter: React.FC = () => (
  <footer style={{
    position: "relative", zIndex: 1,
    borderTop: "1px solid rgba(201,168,76,0.1)",
    padding: "26px 24px", textAlign: "center",
    background: "rgba(13,15,26,0.5)",
  }}>
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      gap: 14, marginBottom: 7,
      fontFamily: "'Playfair Display', Georgia, serif",
      fontSize: "0.8rem", color: "rgba(201,168,76,0.5)", letterSpacing: "0.06em",
    }}>
      <WaxSeal size={20} />
      <span>Digital Time Capsule &mdash; Every word deserves its moment.</span>
      <WaxSeal size={20} />
    </div>
    <p style={{
      fontFamily: "'Lora', Georgia, serif", fontSize: "0.73rem",
      color: "rgba(240,234,214,0.18)", fontStyle: "italic",
    }}>
      Seal a message today. Let tomorrow be surprised.
    </p>
  </footer>
);

/* ─────────────────────────────────────────────────────────────
   APP SHELL — wraps pages that need the nav bar + footer
   ───────────────────────────────────────────────────────────── */
const AppShell: React.FC<{
  children: React.ReactNode;
  wide?: boolean;
}> = ({ children, wide }) => {
  const { user, loading, signInWithGoogle, signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <AuthBar
        user={user}
        loading={loading}
        onSignOut={async () => {
          await signOut();
          navigate("/login");
        }}
      />
      <main style={{
        position: "relative", zIndex: 1, flex: 1,
        maxWidth: wide ? 960 : 820,
        margin: "0 auto", padding: "0 16px",
        width: "100%",
      }}>
        {children}
      </main>
      <AppFooter />
    </>
  );
};

/* ─────────────────────────────────────────────────────────────
   FULL-BLEED SHELL — for splash/login/onboarding (no max-width)
   ───────────────────────────────────────────────────────────── */
const FullShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <AuthBar
        user={user}
        loading={loading}
        onSignOut={async () => {
          await signOut();
          navigate("/login");
        }}
      />
      <main style={{ position: "relative", zIndex: 1, flex: 1 }}>
        {children}
      </main>
    </>
  );
};

/* ─────────────────────────────────────────────────────────────
   ROUTE WRAPPERS — pull in hooks at route level
   ───────────────────────────────────────────────────────────── */

/** Splash — no auth required */
const SplashRoute: React.FC = () => (
  <FullShell><SplashScreen /></FullShell>
);

/** Login — passes auth helpers down */
const LoginRoute: React.FC = () => {
  const { user, loading, signInWithGoogle } = useAuth();
  const { isOnboarded, loaded: onboardingLoaded } = useOnboarding();

  return (
    <FullShell>
      <LoginPage
        user={user}
        loading={loading}
        onSignInGoogle={signInWithGoogle}
        isOnboarded={isOnboarded}
        onboardingLoaded={onboardingLoaded}
      />
    </FullShell>
  );
};

/** Onboarding — requires any kind of auth */
const OnboardingRoute: React.FC = () => {
  const { user } = useAuth();
  const { saveProfile } = useOnboarding();
  const navigate = useNavigate();

  useEffect(() => {
    // If no user at all — redirect to login
    if (user === null) navigate("/login", { replace: true });
  }, [user, navigate]);

  const handleComplete = (p: SenderProfile) => {
    saveProfile(p);
    navigate("/create", { replace: true });
  };

  return (
    <FullShell>
      <OnboardingPage user={user} onComplete={handleComplete} />
    </FullShell>
  );
};

/** Create capsule — requires onboarding */
const CreateRoute: React.FC = () => {
  const { user } = useAuth();
  const { isOnboarded, loaded, profile } = useOnboarding();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loaded) return;
    if (user === null) {
      navigate("/login", { replace: true });
      return;
    }
    if (!isOnboarded) navigate("/onboarding", { replace: true });
  }, [user, isOnboarded, loaded, navigate]);

  return (
    <AppShell>
      <CreateCapsule user={user} senderProfile={profile} />
    </AppShell>
  );
};

/** Dashboard */
const DashboardRoute: React.FC = () => {
  const { user, loading } = useAuth();
  const { isOnboarded, loaded } = useOnboarding();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loaded || loading) return; // Wait for auth and onboarding to load
    if (user === null) {
      navigate("/login", { replace: true });
      return;
    }
    if (!isOnboarded) {
      navigate("/onboarding", { replace: true });
    }
  }, [user, loading, isOnboarded, loaded, navigate]);

  if (loading || !loaded || user === null || !isOnboarded) {
    // Optionally render a loading spinner or null while redirecting
    return null;
  }

  return (
    <AppShell wide>
      <Dashboard user={user} />
    </AppShell>
  );
};

/** Capsule unlock page */
const CapsuleRoute: React.FC = () => (
  <AppShell>
    <CapsulePage />
  </AppShell>
);

/** Settings page */
const SettingsRoute: React.FC = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user === null) {
      navigate("/login", { replace: true });
    }
  }, [user, loading, navigate]);

  if (loading || user === null) {
    return null;
  }

  return (
    <AppShell>
      <SettingsPage user={user} />
    </AppShell>
  );
};

/* ─────────────────────────────────────────────────────────────
   404 NOT FOUND
   ───────────────────────────────────────────────────────────── */
const NotFound: React.FC = () => (
  <AppShell>
    <div style={{
      minHeight: "60vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", textAlign: "center",
      gap: 18, padding: "40px 24px",
    }}>
      <WaxSeal size={72} />
      <h2 style={{
        fontFamily: "'Playfair Display',Georgia,serif",
        fontSize: "clamp(1.6rem,4vw,2.4rem)", color: "#F0EAD6", fontWeight: 600,
      }}>
        Page Not Found
      </h2>
      <p style={{
        fontFamily: "'Lora',Georgia,serif", fontSize: "0.95rem",
        color: "rgba(240,234,214,0.42)", fontStyle: "italic",
        maxWidth: 380, lineHeight: 1.8,
      }}>
        The page you are looking for does not exist or may have been moved.
      </p>
      <a href="/" style={{
        display: "inline-flex", alignItems: "center", gap: 8,
        padding: "12px 28px", background: "transparent",
        border: "1.5px solid rgba(201,168,76,0.38)", borderRadius: 50,
        fontFamily: "'Lora',Georgia,serif", fontSize: "0.9rem",
        color: "#C9A84C", textDecoration: "none", transition: "all 0.2s",
        marginTop: 8,
      }}>
        Return to Vault
      </a>
    </div>
  </AppShell>
);

/* ─────────────────────────────────────────────────────────────
   ROOT APP
   ───────────────────────────────────────────────────────────── */
export default function App() {
  return (
    <>
      {/* Shared ambient background */}
      <AmbientOrbs />

      <div style={{
        position: "relative", zIndex: 1,
        display: "flex", flexDirection: "column", minHeight: "100vh",
      }}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<SplashRoute />} />
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/onboarding" element={<OnboardingRoute />} />
            <Route path="/create" element={<CreateRoute />} />
            <Route path="/dashboard" element={<DashboardRoute />} />
            <Route path="/settings" element={<SettingsRoute />} />
            <Route path="/open/:capsuleId" element={<CapsuleRoute />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </div>

      {/* Global animation keyframes */}
      <style>{`
        @keyframes orbFloat {
          0%, 100% { transform: translate(0,0) scale(1); }
          33%       { transform: translate(18px,-28px) scale(1.04); }
          66%       { transform: translate(-14px,14px) scale(0.96); }
        }
      `}</style>
    </>
  );
}
