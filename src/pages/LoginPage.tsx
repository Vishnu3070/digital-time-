// ============================================================
// LOGIN PAGE — Elegant auth gateway
// Only Google sign-in is allowed
// After auth → redirect to /onboarding (if new) or /create
// ============================================================
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  WaxSeal, IconGoogle, IconArrowRight,
  IconShield, IconClock, IconFeather,
} from "../components/Icons";
import type { User } from "../types";

interface LoginPageProps {
  user: User | null;
  loading: boolean;
  onSignInGoogle: () => Promise<void>;
  isOnboarded: boolean;
  onboardingLoaded: boolean;
}

/* ── Benefit pill shown below each button ── */
const BenefitPill: React.FC<{ icon: React.ReactNode; text: string }> = ({ icon, text }) => (
  <div className="lp-benefit">
    {icon}
    <span>{text}</span>
  </div>
);

/* ── Component removed - only Google sign-in is now available ── */

/* ── Animated quote below the card ── */
const QUOTES = [
  `"A letter to the future is an act of faith."`,
  `"We write to be remembered by those we love."`,
  `"Time is the only ink that never fades."`,
  `"Seal a truth today; gift it to tomorrow."`,
];

const FloatingQuote: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const id = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIdx(i => (i + 1) % QUOTES.length);
        setFade(true);
      }, 480);
    }, 5500);
    return () => clearInterval(id);
  }, []);

  return (
    <p className={`lp-quote ${fade ? "lp-quote-vis" : ""}`}>
      {QUOTES[idx]}
    </p>
  );
};

/* ════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ════════════════════════════════════════════════════════════ */
const LoginPage: React.FC<LoginPageProps> = ({
  user, loading, onSignInGoogle, isOnboarded, onboardingLoaded,
}) => {
  const navigate = useNavigate();
  const [vis, setVis] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [emailBusy, setEmailBusy] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Entrance animation
  useEffect(() => {
    const t = setTimeout(() => setVis(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Redirect if already authenticated and onboarding status is known
  useEffect(() => {
    if (!loading && onboardingLoaded && user) {
      if (isOnboarded) {
        navigate("/create", { replace: true });
      } else {
        navigate("/onboarding", { replace: true });
      }
    }
  }, [user, loading, isOnboarded, onboardingLoaded, navigate]);

  const handleGoogle = async () => {
    setGoogleBusy(true);
    setErrorMsg(null);
    try {
      await onSignInGoogle();
      // Navigation handled by the useEffect above once user state updates
    } catch {
      setErrorMsg("Google sign-in failed. Please try again.");
    } finally {
      setGoogleBusy(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setEmailBusy(true);
    setErrorMsg(null);
    try {
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      const { auth } = await import("../firebase/firebaseClient");
      await signInWithEmailAndPassword(auth, email, password);
      // Navigation handled by the useEffect above
    } catch (err: any) {
      setErrorMsg(err.message || "Email sign-in failed.");
    } finally {
      setEmailBusy(false);
    }
  };

  // Show loading state while auth or onboarding is loading
  if (loading || !onboardingLoaded) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: "20px",
      }}>
        <WaxSeal size={60} animated />
        <p style={{
          fontFamily: "'Lora', Georgia, serif",
          color: "rgba(201,168,76,0.6)",
          fontSize: "0.95rem",
        }}>Loading...</p>
      </div>
    );
  }

  return (
    <>
      <div className={`lp-root ${vis ? "lp-vis" : ""}`}>

        {/* ── Back to splash ── */}
        <button className="lp-back" onClick={() => navigate("/")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back
        </button>

        {/* ── Header ── */}
        <div className="lp-header">
          <div className="lp-seal-ring">
            <WaxSeal size={72} animated />
          </div>
          <h1 className="lp-h1">Welcome to the Vault</h1>
          <p className="lp-sub">
            Choose how you would like to enter.<br />
            <em>Your capsules await.</em>
          </p>
        </div>

        {/* ── Auth card ── */}
        <div className="lp-card">

          {/* Error banner */}
          {errorMsg && (
            <div className="lp-error" role="alert">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                aria-hidden="true" style={{ flexShrink: 0, marginTop: 1 }}>
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              {errorMsg}
            </div>
          )}

          {/* ── Single centered Google sign-in ── */}
          <div className="lp-cols">

            {/* ─ Google column ─ */}
            <div className="lp-col" style={{ maxWidth: 360, margin: '0 auto' }}>
              <p className="lp-col-label">Sign in to continue</p>
              <button
                className="lp-btn lp-btn-google"
                onClick={handleGoogle}
                disabled={googleBusy}
              >
                {googleBusy ? (
                  <span className="lp-spinner" />
                ) : (
                  <IconGoogle size={20} />
                )}
                <span>{googleBusy ? "Signing in…" : "Continue with Google"}</span>
              </button>
              <div className="lp-benefits">
                <BenefitPill icon={<IconShield size={13} />} text="Your capsules saved to your account" />
                <BenefitPill icon={<IconClock size={13} />} text="Access from any device, any time" />
                <BenefitPill icon={<IconFeather size={13} />} text="Manage & track all your capsules" />
              </div>
            </div>

          </div>

          {/* Email / Admin login Section */}
          <div className="lp-email-sect">
            <button className="lp-email-toggle" onClick={() => setShowEmail(!showEmail)}>
              {showEmail ? "Back to standard options" : "Sign in with Email instead"}
            </button>
            {showEmail && (
              <form className="lp-email-form" onSubmit={handleEmailSignIn}>
                <input type="email" placeholder="Email Address" className="p-input"
                  value={email} onChange={e => setEmail(e.target.value)} required />
                <input type="password" placeholder="Password" className="p-input"
                  value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="submit" className="lp-btn lp-btn-google" disabled={emailBusy}>
                  {emailBusy ? <span className="lp-spinner" /> : "Sign In"}
                </button>
                <p className="lp-fine">Use the admin credentials: admin@digicapsule.com</p>
              </form>
            )}
          </div>

          {/* Fine print */}
          <p className="lp-fine">
            By continuing, you agree that your capsule data will be stored securely
            and delivered only on the date you specify. We never share your information.
          </p>
        </div>

        {/* Rotating quote */}
        <FloatingQuote />

      </div>

      {/* ── Scoped styles ── */}
      <style>{`

        .lp-root {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 40px 20px 80px;
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .lp-root.lp-vis {
          opacity: 1;
          transform: translateY(0);
        }

        /* Back button */
        .lp-back {
          align-self: flex-start;
          display: flex;
          align-items: center;
          gap: 7px;
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.85rem;
          color: rgba(201,168,76,0.55);
          padding: 4px 0;
          margin-bottom: 32px;
          transition: color 0.2s;
          max-width: 860px;
          width: 100%;
        }
        .lp-back:hover { color: #C9A84C; }

        /* Header */
        .lp-header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 18px;
          text-align: center;
          margin-bottom: 44px;
        }
        .lp-seal-ring {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .lp-h1 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.9rem, 5vw, 3rem);
          font-weight: 700;
          color: #F0EAD6;
          letter-spacing: -0.01em;
        }
        .lp-sub {
          font-family: 'Lora', Georgia, serif;
          font-size: 1rem;
          color: rgba(240,234,214,0.48);
          line-height: 1.8;
          font-style: italic;
        }
        .lp-sub em { color: rgba(201,168,76,0.72); }

        /* Card */
        .lp-card {
          width: 100%;
          max-width: 760px;
          background: linear-gradient(145deg, #161929 0%, #12152A 100%);
          border: 1px solid rgba(201,168,76,0.2);
          border-radius: 24px;
          padding: 44px 40px;
          box-shadow:
            0 24px 80px rgba(0,0,0,0.55),
            inset 0 1px 0 rgba(201,168,76,0.08);
          margin-bottom: 36px;
        }

        /* Error */
        .lp-error {
          background: rgba(139,26,26,0.17);
          border: 1px solid rgba(192,57,43,0.38);
          border-radius: 10px;
          padding: 13px 18px;
          color: #f5a8a8;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.9rem;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 28px;
          animation: fadeInErr 0.3s ease;
        }
        @keyframes fadeInErr { from { opacity: 0; } to { opacity: 1; } }

        /* Two-column layout */
        .lp-cols {
          display: flex;
          gap: 0;
          align-items: flex-start;
        }
        @media(max-width: 640px) {
          .lp-cols { flex-direction: column; }
        }

        .lp-col {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 20px;
          padding: 0 20px;
        }
        .lp-col:first-child { padding-left: 0; }
        .lp-col:last-child  { padding-right: 0; }
        @media(max-width: 640px) {
          .lp-col { padding: 0; }
        }

        .lp-col-label {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.8rem;
          font-weight: 600;
          color: rgba(201,168,76,0.65);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        /* Auth buttons */
        .lp-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          border-radius: 14px;
          padding: 15px 20px;
          cursor: pointer;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.95rem;
          font-weight: 600;
          transition: all 0.25s ease;
          border: 1.5px solid transparent;
        }
        .lp-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .lp-btn-google {
          background: linear-gradient(145deg, #1e2240, #181c35);
          border-color: rgba(240,234,214,0.15);
          color: #F0EAD6;
        }
        .lp-btn-google:hover:not(:disabled) {
          background: linear-gradient(145deg, #252848, #1c2040);
          border-color: rgba(240,234,214,0.32);
          box-shadow: 0 6px 24px rgba(0,0,0,0.35);
          transform: translateY(-2px);
        }

        .lp-btn-guest {
          background: linear-gradient(135deg, #8B1A1A, #6B1111);
          border-color: rgba(201,168,76,0.38);
          color: #F0EAD6;
          box-shadow: 0 4px 18px rgba(139,26,26,0.38);
        }
        .lp-btn-guest:hover:not(:disabled) {
          background: linear-gradient(135deg, #C0392B, #8B1A1A);
          border-color: rgba(201,168,76,0.65);
          box-shadow: 0 8px 28px rgba(139,26,26,0.55), 0 0 18px rgba(201,168,76,0.12);
          transform: translateY(-2px);
        }
        .lp-btn-guest svg:last-child { margin-left: auto; }

        /* Benefits list */
        .lp-benefits {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .lp-benefit {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.8rem;
          color: rgba(240,234,214,0.42);
          font-style: italic;
          line-height: 1.55;
        }
        .lp-benefit svg {
          color: rgba(201,168,76,0.5);
          flex-shrink: 0;
          margin-top: 2px;
        }

        /* Column separator */
        .lp-col-sep {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          padding: 0 4px;
          flex-shrink: 0;
        }
        @media(max-width: 640px) {
          .lp-col-sep {
            flex-direction: row;
            width: 100%;
            padding: 16px 0;
          }
        }
        .lp-sep-line {
          flex: 1;
          background: linear-gradient(to bottom, transparent, rgba(201,168,76,0.2), transparent);
          width: 1px;
          min-height: 60px;
        }
        @media(max-width: 640px) {
          .lp-sep-line {
            width: auto;
            min-height: 0;
            height: 1px;
            background: linear-gradient(to right, transparent, rgba(201,168,76,0.2), transparent);
          }
        }
        .lp-sep-or {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.75rem;
          font-style: italic;
          color: rgba(240,234,214,0.25);
          padding: 6px 0;
          white-space: nowrap;
        }

        /* Fine print */
        .lp-fine {
          margin-top: 36px;
          padding-top: 22px;
          border-top: 1px solid rgba(201,168,76,0.1);
          font-family: 'Lora', Georgia, serif;
          font-size: 0.73rem;
          color: rgba(240,234,214,0.22);
          font-style: italic;
          text-align: center;
          line-height: 1.8;
        }

        /* Spinners */
        .lp-spinner {
          display: inline-block;
          width: 17px; height: 17px;
          border: 2px solid rgba(240,234,214,0.18);
          border-top-color: rgba(240,234,214,0.7);
          border-radius: 50%;
          animation: lpSpin 0.85s linear infinite;
          flex-shrink: 0;
        }
        .lp-spinner-gold {
          border-color: rgba(201,168,76,0.2);
          border-top-color: #C9A84C;
        }
        @keyframes lpSpin { to { transform: rotate(360deg); } }

        /* Quote */
        .lp-quote {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.9rem;
          font-style: italic;
          color: rgba(240,234,214,0.24);
          text-align: center;
          max-width: 420px;
          line-height: 1.7;
          opacity: 0;
          transition: opacity 0.45s ease;
        }
        .lp-quote.lp-quote-vis { opacity: 1; }

        .lp-email-sect {
          margin-top: 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding-top: 24px;
          border-top: 1px solid rgba(201,168,76,0.1);
        }
        .lp-email-toggle {
          background: none;
          border: none;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.85rem;
          color: rgba(201,168,76,0.5);
          cursor: pointer;
          text-decoration: underline;
          transition: color 0.2s;
        }
        .lp-email-toggle:hover { color: #C9A84C; }
        .lp-email-form {
          width: 100%;
          max-width: 400px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .lp-email-form .p-input {
          background: rgba(0,0,0,0.2);
          border: 1px solid rgba(201,168,76,0.15);
          border-radius: 10px;
        }

        @media(max-width: 640px) {
          .lp-card { padding: 28px 22px; }
          .lp-root { padding: 28px 16px 60px; }
        }
      `}</style>
    </>
  );
};

export default LoginPage;
