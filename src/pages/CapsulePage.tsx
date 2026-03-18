// ============================================================
// CAPSULE PAGE — /open/:capsuleId
// Public unlock landing page. Supports password protection,
// animated wax seal crack, reactions, and full message reveal.
// ============================================================
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { db } from "../firebase/firebaseClient";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import {
  WaxSeal, IconLock, IconKey, IconEye, IconEyeOff, IconArrowLeft,
  IconCalendar, IconScroll, IconWarning, IconHeart, IconFlame,
  IconBulb, IconSparkles,
} from "../components/Icons";


interface CapsuleData {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  unlockDate: string;
  hasPassword: boolean;
  issent: boolean;
  reactions?: Record<string, number>;
}

type Phase = "loading" | "locked" | "cracking" | "revealed" | "error" | "not-ready";

const REACTIONS = [
  { key: "heart", Icon: IconHeart, label: "Love" },
  { key: "fire", Icon: IconFlame, label: "Fire" },
  { key: "bulb", Icon: IconBulb, label: "Insightful" },
  { key: "sparkles", Icon: IconSparkles, label: "Magical" },
];


const CapsulePage: React.FC = () => {
  const { capsuleId } = useParams<{ capsuleId: string }>();
  const navigate = useNavigate();

  const [capsule, setCapsule] = useState<CapsuleData | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [reactions, setReactions] = useState<Record<string, number>>({});
  const [reacted, setReacted] = useState<string | null>(null);

  /* ── Load capsule data ── */
  useEffect(() => {
    if (!capsuleId) { setPhase("error"); return; }
    const load = async () => {
      try {
        const docRef = doc(db, "capsules", capsuleId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          setPhase("error");
          return;
        }

        const data = { id: docSnap.id, ...docSnap.data() } as any;
        // Map Firestore timestamps to ISO strings for existing UI logic
        const formattedData: CapsuleData = {
          ...data,
          createdAt: data.createdAt?.toDate?.().toISOString() || new Date().toISOString(),
          unlockDate: data.unlockDate?.toDate?.().toISOString() || new Date().toISOString(),
        };

        setCapsule(formattedData);
        setReactions(formattedData.reactions ?? {});

        // Check unlock status
        if (new Date(formattedData.unlockDate).getTime() > Date.now()) {
          setPhase("not-ready");
        } else if (formattedData.hasPassword) {
          setPhase("locked");
        } else {
          crack(formattedData);
        }
      } catch (err) {
        console.error("Error loading capsule:", err);
        setPhase("error");
      }
    };
    load();
  }, [capsuleId]);

  const crack = (data: CapsuleData) => {
    setCapsule(data);
    setPhase("cracking");
    setTimeout(() => setPhase("revealed"), 2200);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim() || !capsule) return;
    setVerifying(true);
    setPassError(null);
    try {
      // 1. Always attempt the secure Vercel API first
      const res = await axios.post(`/api/unlock`, {
        capsuleId: capsule.id,
        password
      }, { timeout: 8_000 });

      if (res.data.success) {
        crack({ ...capsule, message: res.data.message ?? capsule.message });
      } else {
        setPassError("Incorrect password. The vault remains sealed.");
      }
    } catch (err: any) {
      // 2. Local Fallback (For 'npm run dev' testing)
      // If we are on localhost and the API failed (likely 404), try a direct Firestore check
      const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      if (isLocal && (err.response?.status === 404 || err.code === "ERR_NETWORK")) {
        console.warn("API not found locally. Falling back to frontend-only password check (Development Mode).");
        try {
          const docRef = doc(db, "capsules", capsule.id);
          const docSnap = await getDoc(docRef);
          const realPass = docSnap.data()?.password;

          if (realPass === password) {
            crack(capsule); // Success
          } else {
            setPassError("Incorrect password (Local Fallback).");
          }
        } catch (subErr) {
          setPassError("Backend API needed. Please deploy to Vercel for full security.");
        }
      } else {
        setPassError(err.response?.data?.error || "Connection error. Please try again.");
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleReaction = async (key: string) => {
    if (reacted || !capsule) return;
    const updated = { ...reactions, [key]: (reactions[key] ?? 0) + 1 };
    setReactions(updated);
    setReacted(key);
    try {
      const docRef = doc(db, "capsules", capsule.id);
      await updateDoc(docRef, {
        [`reactions.${key}`]: increment(1)
      });
    } catch (err) {
      console.error("Failed to save reaction:", err);
    }
  };

  const fmt = (d: string) => new Date(d).toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  /* ──────────────────── RENDERS ──────────────────── */

  if (phase === "loading") return (
    <div className="cp-center">
      <div className="cp-spinner" />
      <p className="cp-loading-text">Retrieving your capsule…</p>
      <CapsuleStyles />
    </div>
  );

  if (phase === "error") return (
    <div className="cp-center">
      <IconWarning size={36} style={{ color: "#f5a8a8", marginBottom: 16 }} />
      <h2 className="cp-err-h2">Capsule Not Found</h2>
      <p className="cp-err-sub">This capsule may have been deleted or the link is invalid.</p>
      <button className="cp-back-btn" onClick={() => navigate("/")}>
        <IconArrowLeft size={16} /> Return Home
      </button>
      <CapsuleStyles />
    </div>
  );

  if (phase === "not-ready" && capsule) return (
    <div className="cp-center">
      <WaxSeal size={80} />
      <h2 className="cp-sealed-h2">Not Yet Unlocked</h2>
      <p className="cp-sealed-sub">
        This capsule is sealed until <strong>{fmt(capsule.unlockDate)}</strong>.
        Come back then to reveal the message.
      </p>
      <button className="cp-back-btn" onClick={() => navigate("/")}>
        <IconArrowLeft size={16} /> Return Home
      </button>
      <CapsuleStyles />
    </div>
  );

  if (phase === "locked") return (
    <div className="cp-center cp-locked-view">
      <div className="cp-lock-seal">
        <WaxSeal size={80} />
      </div>
      <h2 className="cp-sealed-h2">Password Required</h2>
      <p className="cp-sealed-sub">
        This capsule is protected. Enter the unlock password to reveal the message.
      </p>
      <form className="cp-pass-form" onSubmit={handlePasswordSubmit}>
        <div className="cp-pass-wrap">
          <IconKey size={16} className="cp-pass-icon" />
          <input
            type={showPass ? "text" : "password"}
            className="cp-pass-input"
            placeholder="Enter unlock password…"
            value={password}
            onChange={e => { setPassword(e.target.value); setPassError(null); }}
            autoFocus
          />
          <button type="button" className="cp-eye-btn" onClick={() => setShowPass(s => !s)}>
            {showPass ? <IconEyeOff size={16} /> : <IconEye size={16} />}
          </button>
        </div>
        {passError && (
          <p className="cp-pass-error">
            <IconWarning size={14} /> {passError}
          </p>
        )}
        <button type="submit" className="cp-unlock-btn" disabled={verifying || !password.trim()}>
          {verifying ? <span className="cp-spinner-sm" /> : <IconLock size={16} />}
          {verifying ? "Verifying…" : "Unlock Capsule"}
        </button>
      </form>
      <CapsuleStyles />
    </div>
  );

  if (phase === "cracking") return (
    <div className="cp-center cp-cracking">
      <div className="cp-crack-seal">
        <WaxSeal size={120} />
        <div className="crack-line crack-1" />
        <div className="crack-line crack-2" />
        <div className="crack-line crack-3" />
      </div>
      <p className="cp-cracking-text">Breaking the seal…</p>
      <CapsuleStyles />
    </div>
  );

  /* ── REVEALED ── */
  return (
    <div className="cp-revealed">
      {/* Back nav */}
      <button className="cp-back-top" onClick={() => navigate("/")}>
        <IconArrowLeft size={15} />
        Home
      </button>

      {/* Header seal */}
      <div className="cp-reveal-header">
        <div className="cp-reveal-seal">
          <WaxSeal size={72} />
          <div className="reveal-ring r1" /><div className="reveal-ring r2" />
        </div>
        <h1 className="cp-reveal-title">{capsule?.title}</h1>
        <div className="cp-reveal-meta">
          <span className="meta-item"><IconScroll size={13} /> Sealed {fmt(capsule?.createdAt ?? "")}</span>
          <span className="meta-sep">·</span>
          <span className="meta-item"><IconCalendar size={13} /> Unlocked {fmt(capsule?.unlockDate ?? "")}</span>
        </div>
      </div>

      {/* Message card */}
      <div className="cp-message-card">
        <div className="msg-top-bar" />
        <div className="cp-message-body">
          {capsule?.message.split("\n").map((line, i) => (
            <React.Fragment key={i}>
              {line}
              {i < (capsule.message.split("\n").length - 1) && <br />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Reactions */}
      <div className="cp-reactions">
        <p className="reactions-label">Leave a reaction</p>
        <div className="reactions-row">
          {REACTIONS.map(({ key, Icon, label }) => (
            <button
              key={key}
              className={`reaction-btn ${reacted === key ? "reacted" : ""} ${reacted && reacted !== key ? "dimmed" : ""}`}
              onClick={() => handleReaction(key)}
              disabled={!!reacted}
              title={label}
            >
              <Icon size={22} className="reaction-icon" />
              {(reactions[key] ?? 0) > 0 && (
                <span className="reaction-count">{reactions[key]}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <CapsuleStyles />
    </div>
  );
};

/* Scoped styles in a fragment component */
const CapsuleStyles: React.FC = () => (
  <style>{`
    .cp-center {
      min-height: 70vh; display: flex; flex-direction: column;
      align-items: center; justify-content: center; text-align: center;
      padding: 40px 24px; gap: 16px;
    }

    /* Loading */
    .cp-spinner {
      width: 44px; height: 44px;
      border: 3px solid rgba(201,168,76,0.15); border-top-color: #C9A84C;
      border-radius: 50%; animation: spin 0.9s linear infinite; margin-bottom: 8px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .cp-loading-text {
      font-family: 'Lora', Georgia, serif; font-size: 0.92rem;
      color: rgba(240,234,214,0.38); font-style: italic;
    }
    .cp-spinner-sm {
      display: inline-block; width: 14px; height: 14px;
      border: 2px solid rgba(240,234,214,0.2); border-top-color: #C9A84C;
      border-radius: 50%; animation: spin 0.8s linear infinite;
    }

    /* Error / sealed */
    .cp-err-h2, .cp-sealed-h2 {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(1.5rem, 4vw, 2.2rem); font-weight: 600; color: #F0EAD6;
    }
    .cp-err-sub, .cp-sealed-sub {
      font-family: 'Lora', Georgia, serif; font-size: 0.95rem;
      color: rgba(240,234,214,0.45); font-style: italic; max-width: 420px; line-height: 1.8;
    }
    .cp-sealed-sub strong { color: rgba(201,168,76,0.75); font-style: normal; }
    .cp-back-btn {
      display: inline-flex; align-items: center; gap: 8px;
      padding: 11px 26px; background: transparent;
      border: 1px solid rgba(201,168,76,0.35); border-radius: 50px;
      font-family: 'Lora', Georgia, serif; font-size: 0.88rem;
      color: #C9A84C; cursor: pointer; transition: all 0.2s; margin-top: 8px;
    }
    .cp-back-btn:hover {
      background: rgba(201,168,76,0.08); border-color: rgba(201,168,76,0.6);
    }

    /* Password form */
    .cp-locked-view { gap: 20px; }
    .cp-lock-seal { animation: lockPulse 2s ease-in-out infinite; }
    @keyframes lockPulse {
      0%, 100% { filter: drop-shadow(0 0 6px rgba(139,26,26,0.5)); }
      50% { filter: drop-shadow(0 0 18px rgba(139,26,26,0.8)); }
    }
    .cp-pass-form { display: flex; flex-direction: column; gap: 14px; width: 100%; max-width: 380px; }
    .cp-pass-wrap {
      position: relative;
      background: linear-gradient(145deg, #161929, #12152A);
      border: 1px solid rgba(201,168,76,0.28); border-radius: 12px;
      display: flex; align-items: center;
    }
    .cp-pass-icon {
      position: absolute; left: 16px; color: rgba(201,168,76,0.55); flex-shrink: 0;
    }
    .cp-pass-input {
      width: 100%; background: transparent; border: none; outline: none;
      padding: 15px 48px 15px 44px;
      font-family: 'Lora', Georgia, serif; font-size: 1rem; color: #F0EAD6;
      caret-color: #C9A84C;
    }
    .cp-pass-input::placeholder { color: rgba(240,234,214,0.28); font-style: italic; }
    .cp-eye-btn {
      position: absolute; right: 14px; background: none; border: none;
      cursor: pointer; color: rgba(201,168,76,0.5); transition: color 0.2s; padding: 4px;
    }
    .cp-eye-btn:hover { color: #C9A84C; }
    .cp-pass-error {
      display: flex; align-items: center; gap: 7px;
      font-family: 'Lora', Georgia, serif; font-size: 0.83rem;
      color: #f5a8a8; animation: fadeIn 0.25s ease;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    .cp-unlock-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 9px;
      padding: 14px 32px;
      background: linear-gradient(135deg, #8B1A1A, #6B1111);
      border: 1.5px solid rgba(201,168,76,0.38); border-radius: 50px;
      font-family: 'Playfair Display', Georgia, serif; font-size: 1rem;
      font-weight: 600; color: #F0EAD6; cursor: pointer; transition: all 0.25s;
    }
    .cp-unlock-btn:hover:not(:disabled) {
      background: linear-gradient(135deg, #C0392B, #8B1A1A);
      transform: translateY(-1px); box-shadow: 0 6px 24px rgba(139,26,26,0.5);
    }
    .cp-unlock-btn:disabled { opacity: 0.5; cursor: not-allowed; }

    /* Cracking */
    .cp-cracking { gap: 28px; }
    .cp-crack-seal {
      position: relative; width: 160px; height: 160px;
      display: flex; align-items: center; justify-content: center;
      animation: crackShake 2s ease both;
    }
    @keyframes crackShake {
      0%,100% { transform: translateX(0) rotate(0); }
      10%      { transform: translateX(-4px) rotate(-1deg); }
      20%      { transform: translateX(4px) rotate(1deg); }
      30%      { transform: translateX(-3px) rotate(-0.5deg); }
      40%      { transform: translateX(3px) rotate(0.5deg); }
      80%      { transform: scale(1); opacity: 1; }
      95%      { transform: scale(1.1); opacity: 0.6; }
      100%     { transform: scale(0); opacity: 0; }
    }
    .crack-line {
      position: absolute; background: rgba(240,234,214,0.7);
      animation: crackGrow 2s ease forwards;
    }
    .crack-1 { width: 2px; height: 0; top: 20%; left: 45%; transform-origin: top; transform: rotate(15deg); animation-delay: 0.3s; }
    .crack-2 { width: 2px; height: 0; top: 30%; left: 55%; transform-origin: top; transform: rotate(-20deg); animation-delay: 0.5s; }
    .crack-3 { width: 2px; height: 0; top: 15%; left: 50%; transform-origin: top; transform: rotate(5deg); animation-delay: 0.7s; }
    @keyframes crackGrow {
      0%   { height: 0; opacity: 0; }
      40%  { opacity: 1; }
      100% { height: 55px; opacity: 0; }
    }
    .cp-cracking-text {
      font-family: 'Lora', Georgia, serif; font-size: 0.95rem;
      color: rgba(240,234,214,0.42); font-style: italic;
      animation: pulse 1.2s ease-in-out infinite;
    }
    @keyframes pulse { 0%,100% { opacity: 0.4; } 50% { opacity: 1; } }

    /* Revealed */
    .cp-revealed {
      max-width: 720px; margin: 0 auto; padding: 32px 20px 80px;
      animation: revealIn 0.7s ease both;
    }
    @keyframes revealIn {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .cp-back-top {
      display: inline-flex; align-items: center; gap: 7px;
      background: none; border: none; cursor: pointer;
      font-family: 'Lora', Georgia, serif; font-size: 0.82rem;
      color: rgba(201,168,76,0.55); padding: 0; margin-bottom: 36px;
      transition: color 0.2s;
    }
    .cp-back-top:hover { color: #C9A84C; }

    .cp-reveal-header { text-align: center; margin-bottom: 40px; }
    .cp-reveal-seal {
      position: relative; display: inline-flex; align-items: center;
      justify-content: center; margin-bottom: 24px;
    }
    .reveal-ring {
      position: absolute; border-radius: 50%; border: 1px solid rgba(201,168,76,0.25);
      animation: revealRingPulse 2.5s ease-out infinite;
    }
    .r1 { width: 100px; height: 100px; animation-delay: 0s; }
    .r2 { width: 130px; height: 130px; animation-delay: 0.5s; border-color: rgba(201,168,76,0.12); }
    @keyframes revealRingPulse {
      0% { transform: scale(0.9); opacity: 0; }
      40% { opacity: 1; }
      100% { transform: scale(1.12); opacity: 0; }
    }
    .cp-reveal-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(1.8rem, 5vw, 3rem);
      font-weight: 600; color: #F0EAD6; margin-bottom: 14px; line-height: 1.2;
    }
    .cp-reveal-meta {
      display: flex; align-items: center; justify-content: center;
      gap: 10px; flex-wrap: wrap;
    }
    .meta-item {
      display: inline-flex; align-items: center; gap: 6px;
      font-family: 'Lora', Georgia, serif; font-size: 0.8rem;
      color: rgba(240,234,214,0.38); font-style: italic;
    }
    .meta-sep { color: rgba(201,168,76,0.3); }

    /* Message card */
    .cp-message-card {
      background: linear-gradient(145deg, #161929, #12152A);
      border: 1px solid rgba(201,168,76,0.22); border-radius: 18px;
      overflow: hidden; margin-bottom: 40px;
      box-shadow: 0 10px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(201,168,76,0.07);
    }
    .msg-top-bar {
      height: 3px;
      background: linear-gradient(90deg, #8B1A1A, #C9A84C, #8B1A1A);
    }
    .cp-message-body {
      padding: 40px 44px;
      font-family: 'Lora', Georgia, serif; font-size: 1.08rem;
      color: #F0EAD6; line-height: 2.0;
      border-left: 3px solid rgba(201,168,76,0.35);
      margin: 24px 28px;
      border-radius: 2px;
      padding-left: 28px;
      background: rgba(201,168,76,0.03);
    }
    @media(max-width: 480px) {
      .cp-message-body { padding: 20px 20px; margin: 16px 14px; font-size: 0.98rem; }
    }

    /* Reactions */
    .cp-reactions { text-align: center; }
    .reactions-label {
      font-family: 'Playfair Display', Georgia, serif; font-size: 0.85rem;
      color: rgba(201,168,76,0.6); letter-spacing: 0.08em; text-transform: uppercase;
      margin-bottom: 16px;
    }
    .reactions-row { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
    .reaction-btn {
      display: flex; flex-direction: column; align-items: center; gap: 6px;
      padding: 14px 18px; min-width: 64px;
      background: linear-gradient(145deg, #161929, #12152A);
      border: 1px solid rgba(201,168,76,0.2); border-radius: 14px;
      cursor: pointer; transition: all 0.22s;
      color: rgba(240,234,214,0.45);
    }
    .reaction-btn:hover:not(:disabled) {
      border-color: rgba(201,168,76,0.5); color: #C9A84C;
      transform: translateY(-3px) scale(1.05);
      box-shadow: 0 6px 20px rgba(0,0,0,0.3);
    }
    .reaction-btn.reacted {
      border-color: rgba(201,168,76,0.55); color: #C9A84C;
      background: linear-gradient(145deg, rgba(139,26,26,0.2), #12152A);
      box-shadow: 0 0 16px rgba(201,168,76,0.12);
    }
    .reaction-btn.dimmed { opacity: 0.35; cursor: default; }
    .reaction-btn:disabled { cursor: default; }
    .reaction-icon { transition: transform 0.2s; }
    .reaction-btn:hover:not(:disabled) .reaction-icon { transform: scale(1.2); }
    .reaction-count {
      font-family: 'Lora', Georgia, serif; font-size: 0.72rem;
      color: rgba(201,168,76,0.7);
    }
  `}</style>
);

export default CapsulePage;
