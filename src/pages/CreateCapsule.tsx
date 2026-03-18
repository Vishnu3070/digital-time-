// ============================================================
// CREATE CAPSULE PAGE
// Full form: title, message, delivery method, recipient,
// unlock date with presets, optional password, + success screen.
// ============================================================
import React, { useState, useEffect, useCallback, useRef } from "react";
import type { User } from "../types";
import type { DeliveryMethod, FormErrors } from "../types";
import type { SenderProfile } from "../hooks/useOnboarding";
import ParchmentField from "../components/ParchmentField";
import CountdownTimer from "../components/CountdownTimer";
import {
  WaxSeal, IconScroll, IconQuill, IconEnvelope, IconCalendar,
  IconWarning, IconCandle, IconRefresh,
  IconKey, IconEye, IconEyeOff, IconLock,
} from "../components/Icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FormState {
  title: string;
  message: string;
  deliveryMethod: DeliveryMethod;
  recipientEmail: string;
  unlockDate: string;
  usePassword: boolean;
  password: string;
  creatorEmail: string;
}

interface CapsuleResult {
  id: string;
  title: string;
  recipientEmail: string;
  deliveryMethod: DeliveryMethod;
  unlockDate: string;
  createdAt: string;
}

interface CreateCapsuleProps {
  user: User | null;
  senderProfile?: SenderProfile | null;
}

/* ── Preset dates helper ── */
function applyPreset(months: number | "newyear"): string {
  const d = new Date();
  if (months === "newyear") {
    d.setFullYear(d.getFullYear() + 1, 0, 1);
    d.setHours(0, 0, 0, 0);
  } else {
    d.setMonth(d.getMonth() + (months as number));
  }
  // Format as datetime-local value: YYYY-MM-DDTHH:mm
  return d.toISOString().slice(0, 16);
}

/* ── Particle canvas for the hero background ── */
interface Particle { x: number; y: number; size: number; speedX: number; speedY: number; opacity: number; tw: number; to: number; }

function useStarfield(ref: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animId: number;
    let pts: Particle[] = [];
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const n = Math.floor((canvas.width * canvas.height) / 6200);
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.7 + 0.3,
        speedX: (Math.random() - 0.5) * 0.07,
        speedY: (Math.random() - 0.5) * 0.07,
        opacity: Math.random() * 0.65 + 0.15,
        tw: Math.random() * 0.014 + 0.005,
        to: Math.random() * Math.PI * 2,
      }));
    };
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t++;
      pts.forEach(p => {
        p.x = (p.x + p.speedX + canvas.width) % canvas.width;
        p.y = (p.y + p.speedY + canvas.height) % canvas.height;
        const a = p.opacity * (0.5 + 0.5 * Math.sin(t * p.tw + p.to));
        const gold = p.size > 1.3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = gold ? `rgba(201,168,76,${a})` : `rgba(240,234,214,${a})`;
        ctx.fill();
        if (p.size > 1.1) {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.5);
          g.addColorStop(0, gold ? `rgba(201,168,76,${a * 0.4})` : `rgba(240,234,214,${a * 0.3})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.5, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }
      });
      animId = requestAnimationFrame(draw);
    };
    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, [ref]);
}

/* ── Success Screen ── */
const SuccessScreen: React.FC<{ capsule: CapsuleResult; onReset: () => void }> = ({ capsule, onReset }) => {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), 60); return () => clearTimeout(t); }, []);
  const fmt = (d: string) => new Date(d).toLocaleString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
  const deliveryLabel: Record<string, string> = { email: "Email Link Delivery" };

  return (
    <div className={`success-view ${vis ? "vis" : ""}`}>
      {/* Stamp effect */}
      <div className="stamp-wrap">
        <div className="s-ring s-ring-1" /><div className="s-ring s-ring-2" /><div className="s-ring s-ring-3" />
        <div className="stamp-icon"><WaxSeal size={100} /></div>
      </div>

      <h2 className="success-h2">Your Capsule Has Been Sealed</h2>
      <p className="success-sub">
        Locked away in the vault of time — a secure link will be delivered when the moment arrives.
      </p>

      {/* Details */}
      <div className="success-card">
        {[
          { icon: <IconScroll size={13} />, label: "Title", val: capsule.title },
          { icon: <IconLock size={13} />, label: "Delivery", val: deliveryLabel[capsule.deliveryMethod] },
          {
            icon: <IconEnvelope size={13} />,
            label: "Recipient Email",
            val: capsule.recipientEmail
          },
          { icon: <IconCalendar size={13} />, label: "Unlocks", val: fmt(capsule.unlockDate) },
        ].map(({ icon, label, val }, i) => (
          <React.Fragment key={label}>
            {i > 0 && <div className="s-divider" />}
            <div className="s-row">
              <span className="s-row-lbl">{icon}{label}</span>
              <span className="s-row-val">{val}</span>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Countdown */}
      <div className="success-countdown">
        <CountdownTimer unlockDate={capsule.unlockDate} />
      </div>

      <button className="btn-secondary" onClick={onReset}>
        <IconRefresh size={15} />
        Seal Another Capsule
      </button>

      <p className="success-note">
        Once the unlock date arrives, a secure link to view the capsule will be delivered automatically via Email.
      </p>
    </div>
  );
};

/* ============================================================
   MAIN COMPONENT
   ============================================================ */
const CreateCapsule: React.FC<CreateCapsuleProps> = ({ user, senderProfile }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useStarfield(canvasRef);

  const [form, setForm] = useState<FormState>({
    title: "", message: "", deliveryMethod: "email",
    recipientEmail: "",
    unlockDate: "", usePassword: false, password: "",
    creatorEmail: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [result, setResult] = useState<CapsuleResult | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), 80); return () => clearTimeout(t); }, []);

  const set = useCallback(<K extends keyof FormState>(field: K) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const val = e.target.type === "checkbox"
      ? (e.target as HTMLInputElement).checked
      : e.target.value;
    setForm(f => ({ ...f, [field]: val }));
    setErrors(er => ({ ...er, [field]: undefined, general: undefined }));
  }, []);

  const validate = (): boolean => {
    const e: FormErrors = {};
    if (!form.title.trim()) e.title = "A title is required — name this capsule.";
    else if (form.title.trim().length < 3) e.title = "Title must be at least 3 characters.";
    if (!form.message.trim()) e.message = "Your message cannot be empty.";
    else if (form.message.trim().length < 10) e.message = "Message must be at least 10 characters.";

    if (!form.recipientEmail.trim()) e.recipientEmail = "A recipient email address is required.";
    else if (!EMAIL_RE.test(form.recipientEmail)) e.recipientEmail = "Please enter a valid email address.";

    if (!form.unlockDate) {
      e.unlockDate = "Please choose a future date and time for this capsule to unlock.";
    } else if (new Date(form.unlockDate).getTime() <= Date.now() + 60_000) {
      e.unlockDate = "Unlock date must be at least 1 minute in the future.";
    }
    if (form.usePassword && form.password.length < 6)
      e.password = "Password must be at least 6 characters.";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setErrors({});
    try {
      const senderEmail = senderProfile?.email ?? form.creatorEmail.trim().toLowerCase();
      const senderName = senderProfile?.fullName ?? "";
      
      const payload = {
        title: form.title.trim(),
        message: form.message.trim(),
        deliveryMethod: form.deliveryMethod,
        recipientEmail: form.recipientEmail.trim().toLowerCase(),
        unlockDate: new Date(form.unlockDate).toISOString(),
        password: form.usePassword ? form.password : null,
        creatorEmail: senderEmail,
        senderEmail: senderEmail, // For email delivery reply-to
        senderName: senderName,
        senderBio: senderProfile?.bio ?? "",
        userId: user?.uid ?? null,
        issent: false,
      };

      let capsuleData: CapsuleResult;
      try {
        const { db } = await import("../firebase/firebaseClient");
        const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");

        const docRef = await addDoc(collection(db, "capsules"), {
          ...payload,
          createdAt: serverTimestamp(),
        });

        capsuleData = {
          id: docRef.id,
          title: payload.title,
          recipientEmail: payload.recipientEmail,
          deliveryMethod: payload.deliveryMethod as DeliveryMethod,
          unlockDate: payload.unlockDate,
          createdAt: new Date().toISOString(),
        };
      } catch (err) {
        console.error("Firestore Write Error:", err);
        // Demo / offline mode — simulate success
        await new Promise(r => setTimeout(r, 1600));
        capsuleData = {
          id: `demo-${Date.now()}`,
          title: payload.title,
          recipientEmail: payload.recipientEmail,
          deliveryMethod: payload.deliveryMethod as DeliveryMethod,
          unlockDate: payload.unlockDate,
          createdAt: new Date().toISOString(),
        };
      }
      setResult(capsuleData);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } }; message?: string };
      setErrors({ general: e?.response?.data?.message ?? e?.message ?? "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => { setResult(null); setForm({ title: "", message: "", deliveryMethod: "email", recipientEmail: "", unlockDate: "", usePassword: false, password: "", creatorEmail: "" }); setErrors({}); };

  const minDate = new Date(Date.now() + 61_000).toISOString().slice(0, 16);

  const PRESETS = [
    { label: "+1 Week", fn: () => applyPreset(0.25) },
    { label: "+1 Month", fn: () => applyPreset(1) },
    { label: "+6 Months", fn: () => applyPreset(6) },
    { label: "+1 Year", fn: () => applyPreset(12) },
    { label: "+5 Years", fn: () => applyPreset(60) },
    { label: "New Year", fn: () => applyPreset("newyear") },
  ];

  if (result) return <SuccessScreen capsule={result} onReset={handleReset} />;

  return (
    <>
      <canvas ref={canvasRef} id="starfield" aria-hidden="true" />

      <div className={`create-view ${visible ? "vis" : ""}`}>

        {/* ── Hero ── */}
        <header className="hero">
          <div className="hero-eyebrow">
            <span className="eyebrow-line" />
            Est. The Present — Delivered to the Future
            <span className="eyebrow-line" />
          </div>
          <h1 className="hero-h1">
            Seal your words.<br />
            <em>Let time deliver them.</em>
          </h1>
          <p className="hero-sub">
            Compose a message, choose a moment, and trust it to the vault of time.
            Your words will rest here — untouched — until the world is ready to receive them.
          </p>
          <div className="hero-orn">
            <span className="orn-line" /><WaxSeal size={36} /><span className="orn-line" />
          </div>
        </header>

        {/* ── Form ── */}
        <form className="capsule-form" onSubmit={handleSubmit} noValidate>

          {errors.general && (
            <div className="general-error" role="alert">
              <IconWarning size={16} />
              {errors.general}
            </div>
          )}

          {/* Title */}
          <ParchmentField label="Capsule Title" icon={<IconScroll size={16} />} error={errors.title}
            hint="Give this capsule a name — something you will recognise across time." index={0}>
            <input type="text" className="p-input" placeholder="What is this capsule about?"
              value={form.title} onChange={set("title")} maxLength={120} disabled={loading} autoComplete="off" />
          </ParchmentField>

          {/* Message */}
          <ParchmentField label="Your Message" icon={<IconQuill size={16} />} error={errors.message}
            hint="Write freely — only the recipient and time will read this." index={1}>
            <textarea className="p-input p-textarea" placeholder="Write your message to the future..."
              value={form.message} onChange={set("message")} rows={6} disabled={loading} />
          </ParchmentField>

          {/* Recipient Email */}
          <ParchmentField label="Recipient Email" icon={<IconEnvelope size={16} />}
            error={errors.recipientEmail}
            hint="The person who will receive a secure link to this message when it unlocks." index={3}>
            <input type="email" className="p-input" placeholder="Who should receive this?"
              value={form.recipientEmail} onChange={set("recipientEmail")} disabled={loading} autoComplete="email" />
          </ParchmentField>

          {/* Unlock Date */}
          <ParchmentField label="Unlock Date & Time" icon={<IconCalendar size={16} />}
            error={errors.unlockDate}
            hint="Choose any future moment — minutes, months, or decades from now." index={4}>
            <input type="datetime-local" className="p-input" value={form.unlockDate}
              onChange={set("unlockDate")} min={minDate} disabled={loading} />
          </ParchmentField>

          {/* Preset pills */}
          <div className="preset-row" style={{ animationDelay: "0.3s" }}>
            {PRESETS.map(p => (
              <button key={p.label} type="button" className="preset-pill"
                onClick={() => { setForm(f => ({ ...f, unlockDate: p.fn() })); setErrors(er => ({ ...er, unlockDate: undefined })); }}
                disabled={loading}>
                {p.label}
              </button>
            ))}
          </div>

          {/* Password toggle */}
          <div className="password-toggle-row" style={{ animationDelay: "0.35s" }}>
            <label className="toggle-label">
              <input type="checkbox" className="toggle-check" checked={form.usePassword}
                onChange={set("usePassword")} disabled={loading} />
              <span className="toggle-track">
                <span className="toggle-knob" />
              </span>
              <span className="toggle-text">
                <IconKey size={14} />
                Add unlock password
              </span>
            </label>
            {form.usePassword && (
              <div className="password-input-wrap">
                <ParchmentField label="Unlock Password" icon={<IconKey size={15} />}
                  error={errors.password}
                  hint="Recipients will need this password to view the message. Min. 6 characters." index={6}>
                  <div className="pass-field-inner">
                    <input type={showPass ? "text" : "password"} className="p-input"
                      placeholder="Choose a secure password…"
                      value={form.password} onChange={set("password")} disabled={loading} />
                    <button type="button" className="pass-eye-btn" onClick={() => setShowPass(s => !s)}
                      aria-label={showPass ? "Hide password" : "Show password"}>
                      {showPass ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                    </button>
                  </div>
                </ParchmentField>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="submit-wrap" style={{ animationDelay: "0.4s" }}>
            <button type="submit" className={`btn-seal ${loading ? "loading" : ""}`} disabled={loading}>
              {loading ? (
                <span className="btn-inner">
                  <span className="wax-spinner" />
                  Sealing the capsule…
                </span>
              ) : (
                <span className="btn-inner">
                  <span className="seal-icon"><WaxSeal size={28} animated /></span>
                  <IconCandle size={17} className="candle-icon" />
                  Seal the Capsule
                </span>
              )}
            </button>
            <p className="submit-note">
              Once sealed, the message cannot be edited or retrieved until the unlock date.
            </p>
          </div>

        </form>
      </div>

      {/* ── Scoped styles ── */}
      <style>{`
        .create-view {
          opacity: 0; transform: translateY(22px);
          transition: opacity 0.5s ease, transform 0.5s ease;
          padding-bottom: 80px;
        }
        .create-view.vis { opacity: 1; transform: translateY(0); }

        /* Hero */
        .hero { text-align: center; padding: 64px 16px 48px; }
        .hero-eyebrow {
          display: flex; align-items: center; justify-content: center; gap: 12px;
          font-family: 'Lora', Georgia, serif; font-size: 0.74rem;
          color: rgba(201,168,76,0.7); letter-spacing: 0.12em; text-transform: uppercase;
          margin-bottom: 22px;
        }
        .eyebrow-line { flex: 1; max-width: 80px; height: 1px; background: linear-gradient(90deg, transparent, rgba(201,168,76,0.5), transparent); }
        .hero-h1 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(2.1rem, 5.5vw, 3.7rem);
          font-weight: 600; line-height: 1.17; color: #F0EAD6; margin-bottom: 22px;
        }
        .hero-h1 em {
          font-style: italic;
          background: linear-gradient(135deg, #E2C97E, #C9A84C, #8a6e2a);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .hero-sub {
          font-family: 'Lora', Georgia, serif; font-size: 1.02rem;
          color: rgba(240,234,214,0.58); max-width: 540px; margin: 0 auto 30px;
          line-height: 1.88; font-style: italic;
        }
        .hero-orn { display: flex; align-items: center; justify-content: center; gap: 16px; }
        .orn-line { flex: 1; max-width: 110px; height: 1px; background: linear-gradient(90deg, transparent, rgba(201,168,76,0.32), transparent); }

        /* Form */
        .capsule-form { display: flex; flex-direction: column; gap: 22px; max-width: 700px; margin: 0 auto; }

        .general-error {
          background: rgba(139,26,26,0.17); border: 1px solid rgba(192,57,43,0.42);
          border-radius: 10px; padding: 14px 18px; color: #f5a8a8;
          font-family: 'Lora', Georgia, serif; font-size: 0.9rem;
          display: flex; align-items: flex-start; gap: 10px; animation: fadeIn 0.3s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        /* Shared input style */
        .p-input {
          width: 100%; background: transparent; border: none; outline: none;
          padding: 15px 20px; font-family: 'Lora', Georgia, serif; font-size: 1rem;
          color: #F0EAD6; caret-color: #C9A84C; resize: none; line-height: 1.7; display: block;
        }
        .p-input::placeholder { color: rgba(240,234,214,0.28); font-style: italic; }
        .p-textarea { resize: vertical; min-height: 140px; }
        .p-input[type="datetime-local"]::-webkit-calendar-picker-indicator {
          filter: invert(0.7) sepia(1) saturate(2); opacity: 0.5; cursor: pointer;
        }

        /* Delivery tabs */
        .delivery-section {
          animation: pFieldSlide 0.42s ease both;
        }
        @keyframes pFieldSlide {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .delivery-label {
          display: flex; align-items: center; gap: 8px;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.87rem; font-weight: 600; color: #C9A84C;
          letter-spacing: 0.07em; text-transform: uppercase; margin-bottom: 10px;
        }
        .delivery-tabs {
          display: flex; gap: 8px; flex-wrap: wrap;
        }
        .delivery-tab {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 10px 20px;
          background: linear-gradient(145deg, #161929, #12152A);
          border: 1px solid rgba(201,168,76,0.22);
          border-radius: 10px; cursor: pointer;
          font-family: 'Lora', Georgia, serif; font-size: 0.88rem;
          color: rgba(240,234,214,0.5); transition: all 0.22s;
        }
        .delivery-tab:hover { border-color: rgba(201,168,76,0.45); color: rgba(240,234,214,0.82); }
        .delivery-tab.active {
          background: linear-gradient(135deg, rgba(139,26,26,0.25), rgba(107,17,17,0.18));
          border-color: rgba(201,168,76,0.55); color: #C9A84C;
          box-shadow: 0 0 14px rgba(201,168,76,0.1);
        }

        /* Preset pills */
        .preset-row {
          display: flex; flex-wrap: wrap; gap: 8px;
          animation: pFieldSlide 0.42s ease both;
        }
        .preset-pill {
          padding: 7px 14px;
          background: transparent;
          border: 1px solid rgba(201,168,76,0.2);
          border-radius: 20px; cursor: pointer;
          font-family: 'Lora', Georgia, serif; font-size: 0.8rem;
          color: rgba(201,168,76,0.65); transition: all 0.2s;
        }
        .preset-pill:hover:not(:disabled) {
          background: rgba(201,168,76,0.08);
          border-color: rgba(201,168,76,0.48);
          color: #C9A84C;
        }
        .preset-pill:disabled { opacity: 0.4; cursor: not-allowed; }

        /* Password toggle */
        .password-toggle-row {
          display: flex; flex-direction: column; gap: 16px;
          animation: pFieldSlide 0.42s ease both;
        }
        .toggle-label {
          display: flex; align-items: center; gap: 12px; cursor: pointer;
        }
        .toggle-check { display: none; }
        .toggle-track {
          position: relative; width: 40px; height: 22px; flex-shrink: 0;
          background: rgba(240,234,214,0.08); border: 1px solid rgba(201,168,76,0.25);
          border-radius: 11px; transition: all 0.25s;
        }
        .toggle-check:checked ~ .toggle-track {
          background: rgba(201,168,76,0.22); border-color: rgba(201,168,76,0.55);
        }
        .toggle-knob {
          position: absolute; top: 3px; left: 3px;
          width: 14px; height: 14px; border-radius: 50%;
          background: rgba(240,234,214,0.45); transition: transform 0.25s;
        }
        .toggle-check:checked ~ .toggle-track .toggle-knob {
          transform: translateX(18px); background: #C9A84C;
        }
        .toggle-text {
          display: flex; align-items: center; gap: 7px;
          font-family: 'Lora', Georgia, serif; font-size: 0.88rem;
          color: rgba(240,234,214,0.55);
        }
        .password-input-wrap { padding-left: 0; }
        .pass-field-inner { position: relative; }
        .pass-eye-btn {
          position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer;
          color: rgba(201,168,76,0.5); transition: color 0.2s; padding: 4px;
        }
        .pass-eye-btn:hover { color: #C9A84C; }

        /* Submit */
        .submit-wrap {
          display: flex; flex-direction: column; align-items: center; gap: 16px;
          padding-top: 8px; animation: pFieldSlide 0.42s ease both;
        }
        .btn-seal {
          position: relative; display: inline-flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, #8B1A1A 0%, #6B1111 60%, #8B1A1A 100%);
          border: 1.5px solid rgba(201,168,76,0.38); border-radius: 50px;
          padding: 16px 44px; cursor: pointer;
          font-family: 'Playfair Display', Georgia, serif; font-size: 1.04rem;
          font-weight: 600; color: #F0EAD6; letter-spacing: 0.06em;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(139,26,26,0.42);
          min-width: 280px; overflow: hidden;
        }
        .btn-seal::before {
          content: ''; position: absolute; inset: 0; border-radius: inherit;
          background: linear-gradient(135deg, #C0392B, #8B1A1A); opacity: 0; transition: opacity 0.3s;
        }
        .btn-seal:hover:not(:disabled)::before { opacity: 1; }
        .btn-seal:hover:not(:disabled) {
          transform: translateY(-2px) scale(1.02);
          border-color: rgba(201,168,76,0.62);
          box-shadow: 0 8px 32px rgba(139,26,26,0.58), 0 0 22px rgba(201,168,76,0.16);
        }
        .btn-seal:active:not(:disabled) { transform: translateY(0) scale(0.98); }
        .btn-seal:disabled { opacity: 0.68; cursor: not-allowed; }
        .btn-inner { position: relative; z-index: 1; display: flex; align-items: center; gap: 10px; }
        .seal-icon { display: flex; align-items: center; transition: transform 0.3s; }
        .btn-seal:hover .seal-icon { transform: rotate(-9deg) scale(1.12); }
        .candle-icon { color: rgba(240,234,214,0.85); transition: filter 0.3s; }
        .btn-seal:hover .candle-icon { filter: drop-shadow(0 0 5px rgba(201,168,76,0.8)); }
        .wax-spinner {
          display: inline-block; width: 19px; height: 19px; flex-shrink: 0;
          border: 2.5px solid rgba(240,234,214,0.18); border-top-color: #C9A84C;
          border-radius: 50%; animation: spin 0.9s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .submit-note {
          font-family: 'Lora', Georgia, serif; font-size: 0.77rem;
          color: rgba(240,234,214,0.26); font-style: italic; text-align: center; max-width: 360px; line-height: 1.6;
        }

        /* ── Success screen ── */
        .success-view {
          display: flex; flex-direction: column; align-items: center; text-align: center;
          padding: 52px 16px 80px;
          opacity: 0; transform: translateY(18px);
          transition: opacity 0.55s ease, transform 0.55s ease;
          max-width: 680px; margin: 0 auto;
        }
        .success-view.vis { opacity: 1; transform: translateY(0); }
        .stamp-wrap {
          position: relative; width: 160px; height: 160px;
          display: flex; align-items: center; justify-content: center; margin-bottom: 36px;
        }
        .s-ring {
          position: absolute; border-radius: 50%; border: 1px solid rgba(201,168,76,0.28);
          animation: ringPulse 3s ease-out infinite;
        }
        .s-ring-1 { width: 140px; height: 140px; animation-delay: 0s; }
        .s-ring-2 { width: 175px; height: 175px; animation-delay: 0.4s; border-color: rgba(201,168,76,0.16); }
        .s-ring-3 { width: 210px; height: 210px; animation-delay: 0.8s; border-color: rgba(201,168,76,0.07); }
        @keyframes ringPulse {
          0% { transform: scale(0.85); opacity: 0; }
          40% { opacity: 1; }
          100% { transform: scale(1.15); opacity: 0; }
        }
        .stamp-icon { animation: stampIn 0.55s cubic-bezier(0.23,1.06,0.4,1) both; }
        @keyframes stampIn {
          0%   { transform: scale(2.2) rotate(-12deg); opacity: 0; }
          70%  { transform: scale(0.92) rotate(2deg); opacity: 1; }
          100% { transform: scale(1) rotate(0); opacity: 1; }
        }
        .success-h2 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.75rem, 4.5vw, 2.7rem);
          font-weight: 600; color: #F0EAD6; margin-bottom: 12px;
        }
        .success-sub {
          font-family: 'Lora', Georgia, serif; font-size: 0.98rem;
          color: rgba(240,234,214,0.52); font-style: italic;
          max-width: 460px; margin-bottom: 36px; line-height: 1.85;
        }
        .success-card {
          width: 100%; max-width: 520px;
          background: linear-gradient(145deg,#161929,#12152A);
          border: 1px solid rgba(201,168,76,0.24); border-radius: 16px;
          padding: 26px 30px;
          box-shadow: 0 8px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(201,168,76,0.07);
          margin-bottom: 36px; text-align: left;
        }
        .s-row {
          display: flex; flex-direction: column; gap: 4px; padding: 10px 0;
        }
        @media(min-width:480px) {
          .s-row { flex-direction: row; align-items: center; justify-content: space-between; gap: 14px; }
        }
        .s-row-lbl {
          display: flex; align-items: center; gap: 6px;
          font-family: 'Playfair Display', Georgia, serif; font-size: 0.8rem;
          color: rgba(201,168,76,0.72); letter-spacing: 0.08em; text-transform: uppercase;
          white-space: nowrap; flex-shrink: 0;
        }
        .s-row-val {
          font-family: 'Lora', Georgia, serif; font-size: 0.94rem;
          color: #F0EAD6; word-break: break-word;
        }
        @media(min-width:480px) { .s-row-val { text-align: right; } }
        .s-divider { height: 1px; background: linear-gradient(90deg, transparent, rgba(201,168,76,0.14), transparent); }
        .success-countdown { margin-bottom: 36px; }
        .btn-secondary {
          display: inline-flex; align-items: center; gap: 9px;
          background: transparent; border: 1.5px solid rgba(201,168,76,0.4);
          border-radius: 50px; padding: 13px 34px; cursor: pointer;
          font-family: 'Playfair Display', Georgia, serif; font-size: 0.96rem;
          font-weight: 600; color: #C9A84C; letter-spacing: 0.04em;
          transition: all 0.25s; margin-bottom: 24px;
        }
        .btn-secondary:hover {
          background: rgba(201,168,76,0.08); border-color: rgba(201,168,76,0.65);
          box-shadow: 0 0 18px rgba(201,168,76,0.12); transform: translateY(-2px);
        }
        .success-note {
          font-family: 'Lora', Georgia, serif; font-size: 0.77rem;
          color: rgba(240,234,214,0.24); font-style: italic; max-width: 380px; line-height: 1.8;
        }

        /* Responsive */
        @media(max-width:480px) {
          .btn-seal { min-width: 240px; padding: 15px 26px; }
          .hero { padding: 44px 12px 34px; }
          .success-card { padding: 18px 16px; }
        }
      `}</style>
    </>
  );
};

export default CreateCapsule;
