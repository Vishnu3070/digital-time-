// ============================================================
// ONBOARDING PAGE — Sender Profile Setup
// Collects: full name, email, phone (optional), short bio
// Saved to localStorage + Firestore (if user is authenticated)
// This info is shown to the recipient so they know exactly
// who sealed the capsule and from where.
// ============================================================
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import type { User }           from "../types";
import type { SenderProfile }  from "../hooks/useOnboarding";
import {
  WaxSeal,
  IconUser, IconEnvelope, IconPen,
  IconArrowRight, IconWarning, IconCheck, IconShield,
} from "../components/Icons";

interface OnboardingPageProps {
  user:        User | null;
  onComplete:  (profile: SenderProfile) => void;
}

interface OBErrors {
  fullName?: string;
  email?:    string;
  bio?:      string;
  general?:  string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ── Step indicator dot ── */
const StepDot: React.FC<{ active: boolean; done: boolean; n: number }> = ({ active, done, n }) => (
  <div className={`ob-step-dot ${active ? "dot-active" : ""} ${done ? "dot-done" : ""}`}>
    {done
      ? <IconCheck size={11} />
      : <span>{n}</span>
    }
  </div>
);

/* ── Parchment input wrapper ── */
interface OBFieldProps {
  label:    string;
  icon:     React.ReactNode;
  error?:   string;
  hint?:    string;
  required?: boolean;
  children: React.ReactNode;
}

const OBField: React.FC<OBFieldProps> = ({ label, icon, error, hint, required, children }) => (
  <div className="ob-field">
    <label className="ob-field-label">
      {icon}
      {label}
      {required && <span className="ob-req">*</span>}
    </label>
    <div className={`ob-field-body ${error ? "ob-field-error" : ""}`}>
      {children}
    </div>
    {error && (
      <div className="ob-field-err-msg">
        <IconWarning size={13} />
        {error}
      </div>
    )}
    {hint && !error && (
      <p className="ob-field-hint">{hint}</p>
    )}
  </div>
);

/* ── Animated letter motif ── */
const LetterMotif: React.FC<{ step: number }> = ({ step }) => {
  const labels = ["Your Name", "Contact", "About You"];
  return (
    <div className="ob-letter-motif" aria-hidden="true">
      <div className={`ob-letter-body ${step > 0 ? "letter-open" : ""}`}>
        <div className="ob-letter-flap" />
        <div className="ob-letter-inner">
          <div className="ob-letter-line" style={{ width: "72%", opacity: step >= 1 ? 1 : 0.15 }} />
          <div className="ob-letter-line" style={{ width: "55%", opacity: step >= 2 ? 1 : 0.15 }} />
          <div className="ob-letter-line" style={{ width: "80%", opacity: step >= 3 ? 1 : 0.15 }} />
        </div>
      </div>
      <p className="ob-motif-label">
        Step {step + 1} &mdash; {labels[Math.min(step, 2)]}
      </p>
    </div>
  );
};

/* ════════════════════════════════════════════════════════════
   MULTI-STEP ONBOARDING
   Step 0 — Full Name
   Step 1 — Email
   Step 2 — Short bio / tagline (optional)
   Step 3 — Review + Confirm
   ════════════════════════════════════════════════════════════ */
const OnboardingPage: React.FC<OnboardingPageProps> = ({ user, onComplete }) => {
  const navigate = useNavigate();
  const topRef   = useRef<HTMLDivElement>(null);

  const [vis,    setVis]    = useState(false);
  const [step,   setStep]   = useState(0);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    fullName: user?.displayName ?? "",
    email:    user?.email       ?? "",
    bio:      "",
  });
  const [errors, setErrors] = useState<OBErrors>({});

  useEffect(() => {
    const t = setTimeout(() => setVis(true), 80);
    return () => clearTimeout(t);
  }, []);

  // Pre-fill from Google profile if available
  useEffect(() => {
    if (user && !user.isAnonymous) {
      setForm(f => ({
        ...f,
        fullName: f.fullName || user.displayName || "",
        email:    f.email    || user.email        || "",
      }));
    }
  }, [user]);

  const set = (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [field]: e.target.value }));
      setErrors(er => ({ ...er, [field]: undefined }));
    };

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth" });

  /* ── Per-step validation ── */
  const validateStep = (s: number): boolean => {
    const e: OBErrors = {};
    if (s === 0) {
      if (!form.fullName.trim())
        e.fullName = "Your full name is required so the recipient knows who sent this.";
      else if (form.fullName.trim().length < 2)
        e.fullName = "Name must be at least 2 characters.";
      else if (form.fullName.trim().length > 80)
        e.fullName = "Name must be under 80 characters.";
    }
    if (s === 1) {
      if (!form.email.trim())
        e.email = "An email address is required for delivery confirmation.";
      else if (!EMAIL_RE.test(form.email))
        e.email = "Please enter a valid email address.";
    }
    if (s === 2) {
      if (form.bio.length > 200)
        e.bio = "Keep your introduction under 200 characters.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    scrollTop();
    setStep(s => s + 1);
  };

  const back = () => {
    setErrors({});
    scrollTop();
    setStep(s => s - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(step)) return;
    setSaving(true);
    try {
      const profile: SenderProfile = {
        fullName:    form.fullName.trim(),
        email:       form.email.trim().toLowerCase(),
        bio:         form.bio.trim(),
        completedAt: new Date().toISOString(),
      };

      // Persist to Firestore if logged in
      if (user && !user.isAnonymous) {
        try {
          const { db }       = await import("../firebase/firebaseClient");
          const { doc, setDoc } = await import("firebase/firestore");
          await setDoc(doc(db, "users", user.uid), {
            fullName:    profile.fullName,
            email:       profile.email,
            bio:         profile.bio,
            updatedAt:   new Date(),
          }, { merge: true });
        } catch {
          // Firestore unavailable — localStorage fallback handles it
        }
      }

      onComplete(profile);
      navigate("/create", { replace: true });
    } catch {
      setErrors({ general: "Something went wrong. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const STEPS = ["Your Name", "Contact Info", "About You", "Confirm"];

  /* ── Review row ── */
  const ReviewRow: React.FC<{ label: string; value: string; empty?: string }> = ({ label, value, empty }) => (
    <div className="ob-review-row">
      <span className="ob-review-lbl">{label}</span>
      <span className={`ob-review-val ${!value ? "ob-review-empty" : ""}`}>
        {value || empty || "—"}
      </span>
    </div>
  );

  return (
    <>
      <div className={`ob-root ${vis ? "ob-vis" : ""}`} ref={topRef}>

        {/* ── Header ── */}
        <div className="ob-header">
          <WaxSeal size={54} />
          <div className="ob-header-text">
            <h1 className="ob-h1">Tell us about yourself</h1>
            <p className="ob-h1-sub">
              The recipient will see this information — they will know exactly
              who sealed this capsule, and from whom it comes.
            </p>
          </div>
        </div>

        {/* ── Step tracker ── */}
        <div className="ob-steps" role="progressbar" aria-valuenow={step} aria-valuemax={3}>
          {STEPS.map((label, i) => (
            <React.Fragment key={label}>
              <div className="ob-step-item">
                <StepDot active={i === step} done={i < step} n={i + 1} />
                <span className={`ob-step-label ${i === step ? "step-label-active" : ""} ${i < step ? "step-label-done" : ""}`}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`ob-step-connector ${i < step ? "connector-done" : ""}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* ── Letter motif ── */}
        <LetterMotif step={step} />

        {/* ── Form card ── */}
        <div className="ob-card">

          {errors.general && (
            <div className="ob-general-error" role="alert">
              <IconWarning size={15} />
              {errors.general}
            </div>
          )}

          {/* ─ Step 0: Full Name ─ */}
          {step === 0 && (
            <div className="ob-step-content">
              <h2 className="ob-step-h2">What is your name?</h2>
              <p className="ob-step-desc">
                This is how you will appear to the recipient — as the author of
                the time capsule. Write your name exactly as you wish to be remembered.
              </p>
              <OBField
                label="Full Name"
                icon={<IconUser size={16} />}
                error={errors.fullName}
                hint="First and last name, or however you prefer to be addressed."
                required
              >
                <input
                  type="text"
                  className="ob-input"
                  placeholder="e.g. Eleanor Ashford"
                  value={form.fullName}
                  onChange={set("fullName")}
                  autoComplete="name"
                  autoFocus
                  maxLength={80}
                />
              </OBField>

              {/* Character count */}
              <p className="ob-char-count">{form.fullName.length} / 80</p>

              {/* Google prefill notice */}
              {user && !user.isAnonymous && user.displayName && (
                <div className="ob-prefill-notice">
                  <IconCheck size={13} />
                  Pre-filled from your Google account — edit if you prefer a different name.
                </div>
              )}
            </div>
          )}

          {/* ─ Step 1: Contact Info ─ */}
          {step === 1 && (
            <div className="ob-step-content">
              <h2 className="ob-step-h2">How can you be reached?</h2>
              <p className="ob-step-desc">
                Your email is used to send you delivery confirmations and reminders about your capsules.
              </p>
              <OBField
                label="Your Email Address"
                icon={<IconEnvelope size={16} />}
                error={errors.email}
                hint="You will receive a confirmation and a reminder 7 days before delivery."
                required
              >
                <input
                  type="email"
                  className="ob-input"
                  placeholder="e.g. eleanor@example.com"
                  value={form.email}
                  onChange={set("email")}
                  autoComplete="email"
                  autoFocus
                />
              </OBField>
            </div>
          )}

          {/* ─ Step 2: Bio / Tagline ─ */}
          {step === 2 && (
            <div className="ob-step-content">
              <h2 className="ob-step-h2">Introduce yourself to the future</h2>
              <p className="ob-step-desc">
                When the capsule unlocks, the recipient will see a brief introduction
                from you — the person who sealed it. This could be a quote, a feeling,
                or simply where you were in life when you wrote this.
              </p>
              <OBField
                label="A brief introduction"
                icon={<IconPen size={16} />}
                error={errors.bio}
                hint={`Optional — up to 200 characters. ${form.bio.length}/200`}
              >
                <textarea
                  className="ob-input ob-textarea"
                  placeholder={`e.g. "Written from a rainy café in Edinburgh, autumn 2025 — with hope and a cup of tea."`}
                  value={form.bio}
                  onChange={set("bio")}
                  rows={4}
                  maxLength={200}
                  autoFocus
                />
              </OBField>

              <p className="ob-skip-note">
                You can skip this — press Next to continue without an introduction.
              </p>
            </div>
          )}

          {/* ─ Step 3: Review ─ */}
          {step === 3 && (
            <div className="ob-step-content">
              <h2 className="ob-step-h2">Confirm your details</h2>
              <p className="ob-step-desc">
                Before we seal your identity into the vault, please review your information.
                This is what the capsule recipient will see.
              </p>

              <div className="ob-review-card">
                <div className="ob-review-header">
                  <WaxSeal size={36} />
                  <div>
                    <p className="ob-review-name">{form.fullName}</p>
                    <p className="ob-review-role">Capsule Author</p>
                  </div>
                </div>
                <div className="ob-review-divider" />
                <ReviewRow label="Email"  value={form.email} />
                <ReviewRow label="Introduction" value={form.bio}  empty="No introduction" />
              </div>

              <div className="ob-review-notice">
                <IconShield size={14} />
                <span>
                  Your details are stored securely. Only the recipient of your capsule
                  will see this information when their capsule unlocks.
                </span>
              </div>
            </div>
          )}

          {/* ── Navigation buttons ── */}
          <div className="ob-nav">
            {step > 0 && (
              <button className="ob-btn-back" onClick={back} disabled={saving}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
                  aria-hidden="true">
                  <line x1="19" y1="12" x2="5" y2="12" />
                  <polyline points="12 19 5 12 12 5" />
                </svg>
                Back
              </button>
            )}

            <div className="ob-nav-right">
              {step < 3 ? (
                <button className="ob-btn-next" onClick={next}>
                  <span>Next</span>
                  <IconArrowRight size={16} />
                </button>
              ) : (
                <button className="ob-btn-seal" onClick={handleSubmit} disabled={saving}>
                  {saving ? (
                    <>
                      <span className="ob-spinner" />
                      <span>Saving…</span>
                    </>
                  ) : (
                    <>
                      <WaxSeal size={24} />
                      <span>Enter the Vault</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

        </div>

        {/* ── Skip link ── */}
        {step < 3 && (
          <button
            className="ob-skip-all"
            onClick={() => {
              if (form.fullName.trim() && form.email.trim() && EMAIL_RE.test(form.email)) {
                handleSubmit();
              } else {
                setStep(3);
              }
            }}
          >
            Skip setup — fill in details later
          </button>
        )}

      </div>

      {/* ── Scoped styles ── */}
      <style>{`

        .ob-root {
          position: relative;
          z-index: 1;
          max-width: 700px;
          margin: 0 auto;
          padding: 48px 24px 80px;
          opacity: 0;
          transform: translateY(22px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .ob-root.ob-vis { opacity: 1; transform: translateY(0); }

        /* Header */
        .ob-header {
          display: flex;
          align-items: flex-start;
          gap: 22px;
          margin-bottom: 44px;
        }
        @media(max-width: 500px) {
          .ob-header { flex-direction: column; align-items: center; text-align: center; }
        }
        .ob-header-text { flex: 1; }
        .ob-h1 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.7rem, 4.5vw, 2.5rem);
          font-weight: 700;
          color: #F0EAD6;
          margin-bottom: 10px;
          line-height: 1.2;
        }
        .ob-h1-sub {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.95rem;
          color: rgba(240,234,214,0.48);
          font-style: italic;
          line-height: 1.8;
        }

        /* Step tracker */
        .ob-steps {
          display: flex;
          align-items: center;
          gap: 0;
          margin-bottom: 40px;
          overflow-x: auto;
          padding-bottom: 4px;
        }
        .ob-step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
        }
        .ob-step-dot {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          border: 1.5px solid rgba(201,168,76,0.22);
          background: linear-gradient(145deg, #161929, #12152A);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.78rem;
          color: rgba(240,234,214,0.35);
          transition: all 0.3s ease;
          flex-shrink: 0;
        }
        .dot-active {
          border-color: #C9A84C;
          background: linear-gradient(135deg, rgba(201,168,76,0.18), rgba(201,168,76,0.08));
          color: #C9A84C;
          box-shadow: 0 0 14px rgba(201,168,76,0.22);
        }
        .dot-done {
          background: linear-gradient(135deg, rgba(139,26,26,0.35), rgba(107,17,17,0.25));
          border-color: rgba(192,57,43,0.5);
          color: #f5a8a8;
        }
        .ob-step-label {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.7rem;
          color: rgba(240,234,214,0.28);
          white-space: nowrap;
          transition: color 0.3s;
        }
        .step-label-active { color: #C9A84C; }
        .step-label-done   { color: rgba(192,57,43,0.7); }
        .ob-step-connector {
          flex: 1;
          height: 1.5px;
          background: rgba(201,168,76,0.15);
          margin: 0 8px;
          margin-bottom: 22px;
          transition: background 0.4s;
          min-width: 24px;
        }
        .connector-done { background: rgba(192,57,43,0.38); }

        /* Letter motif */
        .ob-letter-motif {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          margin-bottom: 36px;
        }
        .ob-letter-body {
          position: relative;
          width: 80px;
          height: 60px;
          background: linear-gradient(145deg, #1e2240, #181c35);
          border: 1px solid rgba(201,168,76,0.22);
          border-radius: 4px;
          overflow: hidden;
          transition: all 0.4s ease;
        }
        .ob-letter-body.letter-open {
          border-color: rgba(201,168,76,0.42);
          box-shadow: 0 4px 18px rgba(0,0,0,0.4);
        }
        .ob-letter-flap {
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 30px;
          background: linear-gradient(160deg, #1a1e38, #14172e);
          border-bottom: 1px solid rgba(201,168,76,0.15);
          clip-path: polygon(0 0, 100% 0, 50% 60%);
          transform-origin: top center;
          transition: transform 0.4s ease;
        }
        .letter-open .ob-letter-flap {
          transform: rotateX(180deg);
        }
        .ob-letter-inner {
          position: absolute;
          bottom: 10px; left: 10px; right: 10px;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }
        .ob-letter-line {
          height: 2px;
          background: linear-gradient(90deg, rgba(201,168,76,0.5), rgba(201,168,76,0.1));
          border-radius: 1px;
          transition: opacity 0.5s ease;
        }
        .ob-motif-label {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.72rem;
          color: rgba(201,168,76,0.5);
          font-style: italic;
          letter-spacing: 0.06em;
        }

        /* Card */
        .ob-card {
          background: linear-gradient(145deg, #161929, #12152A);
          border: 1px solid rgba(201,168,76,0.2);
          border-radius: 20px;
          padding: 40px 36px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(201,168,76,0.07);
        }
        @media(max-width: 500px) { .ob-card { padding: 26px 20px; } }

        /* General error */
        .ob-general-error {
          background: rgba(139,26,26,0.17);
          border: 1px solid rgba(192,57,43,0.38);
          border-radius: 10px;
          padding: 13px 18px;
          color: #f5a8a8;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.88rem;
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 24px;
        }

        /* Step content */
        .ob-step-content {
          display: flex;
          flex-direction: column;
          gap: 24px;
          animation: obStepIn 0.38s ease both;
        }
        @keyframes obStepIn {
          from { opacity: 0; transform: translateX(18px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .ob-step-h2 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.25rem, 3vw, 1.65rem);
          font-weight: 600;
          color: #F0EAD6;
          line-height: 1.25;
        }
        .ob-step-desc {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.93rem;
          color: rgba(240,234,214,0.48);
          font-style: italic;
          line-height: 1.82;
          margin-top: -12px;
        }

        /* Field styles */
        .ob-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .ob-field-label {
          display: flex;
          align-items: center;
          gap: 7px;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.84rem;
          font-weight: 600;
          color: #C9A84C;
          letter-spacing: 0.07em;
          text-transform: uppercase;
        }
        .ob-req {
          color: rgba(192,57,43,0.8);
          font-size: 0.9em;
        }
        .ob-field-body {
          background: linear-gradient(145deg, #111422, #0e1120);
          border: 1.5px solid rgba(201,168,76,0.22);
          border-radius: 12px;
          transition: border-color 0.22s, box-shadow 0.22s;
          overflow: hidden;
        }
        .ob-field-body:focus-within {
          border-color: rgba(201,168,76,0.58);
          box-shadow: 0 0 0 3px rgba(201,168,76,0.09), inset 0 2px 12px rgba(201,168,76,0.05);
        }
        .ob-field-error { border-color: rgba(192,57,43,0.5); }
        .ob-field-error:focus-within { border-color: rgba(192,57,43,0.7); box-shadow: 0 0 0 3px rgba(192,57,43,0.1); }

        .ob-input {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          padding: 15px 20px;
          font-family: 'Lora', Georgia, serif;
          font-size: 1rem;
          color: #F0EAD6;
          caret-color: #C9A84C;
          display: block;
          line-height: 1.6;
        }
        .ob-input::placeholder { color: rgba(240,234,214,0.25); font-style: italic; }
        .ob-textarea { resize: vertical; min-height: 110px; }

        .ob-field-err-msg {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.82rem;
          color: #f5a8a8;
          font-style: italic;
          animation: errIn 0.28s ease;
        }
        @keyframes errIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
        .ob-field-hint {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.78rem;
          color: rgba(240,234,214,0.3);
          font-style: italic;
          line-height: 1.6;
        }

        .ob-char-count {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.75rem;
          color: rgba(240,234,214,0.22);
          text-align: right;
        }

        .ob-prefill-notice {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.8rem;
          color: rgba(201,168,76,0.6);
          font-style: italic;
          background: rgba(201,168,76,0.06);
          border: 1px solid rgba(201,168,76,0.18);
          border-radius: 8px;
          padding: 10px 14px;
        }

        .ob-skip-note {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.78rem;
          color: rgba(240,234,214,0.25);
          font-style: italic;
        }

        /* Review card */
        .ob-review-card {
          background: linear-gradient(145deg, #111422, #0e1120);
          border: 1px solid rgba(201,168,76,0.22);
          border-radius: 16px;
          padding: 28px 26px;
          display: flex;
          flex-direction: column;
          gap: 0;
        }
        .ob-review-header {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 20px;
        }
        .ob-review-name {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.2rem;
          font-weight: 600;
          color: #F0EAD6;
        }
        .ob-review-role {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.78rem;
          color: rgba(201,168,76,0.6);
          font-style: italic;
          margin-top: 3px;
        }
        .ob-review-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(201,168,76,0.18), transparent);
          margin-bottom: 16px;
        }
        .ob-review-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
          padding: 10px 0;
          border-bottom: 1px solid rgba(201,168,76,0.07);
        }
        .ob-review-row:last-child { border-bottom: none; }
        .ob-review-lbl {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.78rem;
          font-weight: 600;
          color: rgba(201,168,76,0.65);
          letter-spacing: 0.08em;
          text-transform: uppercase;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .ob-review-val {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.9rem;
          color: #F0EAD6;
          text-align: right;
          word-break: break-word;
        }
        .ob-review-empty { color: rgba(240,234,214,0.22); font-style: italic; }

        .ob-review-notice {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          margin-top: 18px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.8rem;
          color: rgba(240,234,214,0.35);
          font-style: italic;
          line-height: 1.65;
        }
        .ob-review-notice svg { color: rgba(201,168,76,0.5); flex-shrink: 0; margin-top: 2px; }

        /* Navigation */
        .ob-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 36px;
          padding-top: 24px;
          border-top: 1px solid rgba(201,168,76,0.1);
          gap: 12px;
        }
        .ob-nav-right { margin-left: auto; }

        .ob-btn-back {
          display: flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          border: 1px solid rgba(240,234,214,0.12);
          border-radius: 10px;
          padding: 11px 20px;
          cursor: pointer;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.88rem;
          color: rgba(240,234,214,0.45);
          transition: all 0.22s;
        }
        .ob-btn-back:hover:not(:disabled) {
          border-color: rgba(240,234,214,0.28);
          color: rgba(240,234,214,0.72);
        }
        .ob-btn-back:disabled { opacity: 0.4; cursor: not-allowed; }

        .ob-btn-next {
          display: flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, rgba(201,168,76,0.15), rgba(201,168,76,0.08));
          border: 1.5px solid rgba(201,168,76,0.42);
          border-radius: 10px;
          padding: 12px 26px;
          cursor: pointer;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.95rem;
          font-weight: 600;
          color: #C9A84C;
          letter-spacing: 0.04em;
          transition: all 0.25s;
        }
        .ob-btn-next:hover {
          background: rgba(201,168,76,0.2);
          border-color: rgba(201,168,76,0.68);
          box-shadow: 0 0 18px rgba(201,168,76,0.14);
          transform: translateY(-1px);
        }

        .ob-btn-seal {
          display: flex;
          align-items: center;
          gap: 10px;
          background: linear-gradient(135deg, #8B1A1A, #6B1111);
          border: 1.5px solid rgba(201,168,76,0.42);
          border-radius: 10px;
          padding: 13px 28px;
          cursor: pointer;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.97rem;
          font-weight: 600;
          color: #F0EAD6;
          letter-spacing: 0.04em;
          transition: all 0.28s;
          box-shadow: 0 4px 18px rgba(139,26,26,0.4);
        }
        .ob-btn-seal:hover:not(:disabled) {
          background: linear-gradient(135deg, #C0392B, #8B1A1A);
          border-color: rgba(201,168,76,0.65);
          box-shadow: 0 8px 28px rgba(139,26,26,0.55), 0 0 18px rgba(201,168,76,0.12);
          transform: translateY(-2px);
        }
        .ob-btn-seal:disabled { opacity: 0.6; cursor: not-allowed; }

        .ob-spinner {
          display: inline-block;
          width: 17px; height: 17px;
          border: 2px solid rgba(240,234,214,0.18);
          border-top-color: rgba(240,234,214,0.7);
          border-radius: 50%;
          animation: obSpin 0.85s linear infinite;
          flex-shrink: 0;
        }
        @keyframes obSpin { to { transform: rotate(360deg); } }

        /* Skip all */
        .ob-skip-all {
          display: block;
          margin: 20px auto 0;
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.78rem;
          color: rgba(240,234,214,0.22);
          font-style: italic;
          text-decoration: underline;
          text-underline-offset: 3px;
          transition: color 0.2s;
        }
        .ob-skip-all:hover { color: rgba(240,234,214,0.5); }
      `}</style>
    </>
  );
};

export default OnboardingPage;
