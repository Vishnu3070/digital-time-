// ============================================================
// SPLASH PAGE — The grand entrance.
// Full-screen animated hero with:
//   • Canvas starfield + floating gold particles
//   • Animated wax seal entrance
//   • Feature trio with SVG icons
//   • Scroll-reveal sections
//   • "Enter the Vault" CTA leading to Login
// ============================================================
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  WaxSeal, IconFeather, IconClock, IconShield,
  IconArrowRight, IconChevronDown, IconGlobe,
} from "../components/Icons";

/* ─────────────────────────────────────────────────────────────
   STARFIELD CANVAS (same engine as CreateCapsule for consistency)
   ───────────────────────────────────────────────────────────── */
interface Star {
  x: number; y: number;
  size: number;
  speedX: number; speedY: number;
  opacity: number;
  tw: number; to: number;
}

const StarfieldCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let stars: Star[] = [];

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
      const n = Math.floor((canvas.width * canvas.height) / 5200);
      stars = Array.from({ length: n }, () => ({
        x:       Math.random() * canvas.width,
        y:       Math.random() * canvas.height,
        size:    Math.random() * 1.9 + 0.25,
        speedX:  (Math.random() - 0.5) * 0.055,
        speedY:  (Math.random() - 0.5) * 0.055,
        opacity: Math.random() * 0.7 + 0.12,
        tw:      Math.random() * 0.012 + 0.004,
        to:      Math.random() * Math.PI * 2,
      }));
    };

    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t++;
      stars.forEach(s => {
        s.x = (s.x + s.speedX + canvas.width)  % canvas.width;
        s.y = (s.y + s.speedY + canvas.height) % canvas.height;
        const a   = s.opacity * (0.45 + 0.55 * Math.sin(t * s.tw + s.to));
        const gold = s.size > 1.4;
        // Core
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = gold
          ? `rgba(201,168,76,${a})`
          : `rgba(240,234,214,${a * 0.8})`;
        ctx.fill();
        // Soft halo on larger stars
        if (s.size > 1.2) {
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.size * 4.5);
          g.addColorStop(0, gold
            ? `rgba(201,168,76,${a * 0.38})`
            : `rgba(240,234,214,${a * 0.22})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 4.5, 0, Math.PI * 2);
          ctx.fillStyle = g;
          ctx.fill();
        }
      });
      animId = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
      }}
    />
  );
};

/* ─────────────────────────────────────────────────────────────
   FLOATING GOLD MOTES — CSS-animated blobs for depth
   ───────────────────────────────────────────────────────────── */
const MOTE_CONFIG = [
  { left: "8%",  top: "18%", w: 320, h: 320, delay: "0s",   dur: "14s", opacity: 0.045 },
  { left: "78%", top: "12%", w: 260, h: 260, delay: "2.1s", dur: "18s", opacity: 0.032 },
  { left: "55%", top: "55%", w: 380, h: 380, delay: "1s",   dur: "12s", opacity: 0.038 },
  { left: "18%", top: "72%", w: 220, h: 220, delay: "3.2s", dur: "16s", opacity: 0.028 },
  { left: "86%", top: "66%", w: 280, h: 280, delay: "0.7s", dur: "20s", opacity: 0.036 },
];

const FloatingMotes: React.FC = () => (
  <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }} aria-hidden="true">
    {MOTE_CONFIG.map((m, i) => (
      <div key={i} style={{
        position: "absolute",
        left: m.left, top: m.top,
        width: m.w, height: m.h,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(201,168,76,0.9), transparent 70%)",
        filter: "blur(72px)",
        opacity: m.opacity,
        animation: `moteFloat ${m.dur} ease-in-out infinite`,
        animationDelay: m.delay,
      }} />
    ))}
  </div>
);

/* ─────────────────────────────────────────────────────────────
   FEATURE CARD
   ───────────────────────────────────────────────────────────── */
interface FeatureCardProps {
  icon:    React.ReactNode;
  title:   string;
  desc:    string;
  delay:   string;
  visible: boolean;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, desc, delay, visible }) => (
  <div className={`splash-feature-card ${visible ? "fcard-vis" : ""}`}
    style={{ animationDelay: delay, transitionDelay: delay }}>
    <div className="fcard-icon">{icon}</div>
    <h3 className="fcard-title">{title}</h3>
    <p  className="fcard-desc">{desc}</p>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   ORNAMENT DIVIDER
   ───────────────────────────────────────────────────────────── */
const OrnamentDivider: React.FC = () => (
  <div className="orn-divider" aria-hidden="true">
    <span className="orn-div-line" />
    <WaxSeal size={22} />
    <span className="orn-div-line" />
  </div>
);

/* ─────────────────────────────────────────────────────────────
   ANIMATED SCROLL INDICATOR
   ───────────────────────────────────────────────────────────── */
const ScrollIndicator: React.FC = () => (
  <div className="scroll-indicator" aria-hidden="true">
    <div className="scroll-ind-line" />
    <IconChevronDown size={18} />
  </div>
);

/* ─────────────────────────────────────────────────────────────
   MAIN SPLASH PAGE
   ───────────────────────────────────────────────────────────── */
const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const [heroVis,     setHeroVis]     = useState(false);
  const [featuresVis, setFeaturesVis] = useState(false);
  const [ctaVis,      setCtaVis]      = useState(false);
  const [btnHovered,  setBtnHovered]  = useState(false);
  const featuresRef = useRef<HTMLDivElement>(null);
  const ctaRef      = useRef<HTMLDivElement>(null);

  // Staggered entrance
  useEffect(() => {
    const t1 = setTimeout(() => setHeroVis(true),     120);
    const t2 = setTimeout(() => setFeaturesVis(true), 700);
    const t3 = setTimeout(() => setCtaVis(true),      1100);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  // Intersection observer for scroll reveals
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            if (e.target === featuresRef.current) setFeaturesVis(true);
            if (e.target === ctaRef.current)      setCtaVis(true);
          }
        });
      },
      { threshold: 0.15 }
    );
    if (featuresRef.current) observer.observe(featuresRef.current);
    if (ctaRef.current)      observer.observe(ctaRef.current);
    return () => observer.disconnect();
  }, []);

  const FEATURES = [
    {
      icon:  <IconFeather  size={28} />,
      title: "Write to the Future",
      desc:  "Compose a letter, a confession, a dream — words that only time is worthy of delivering.",
      delay: "0s",
    },
    {
      icon:  <IconClock size={28} />,
      title: "Sealed Until Ready",
      desc:  "Choose any moment — one week or one decade. Your message rests untouched in the vault.",
      delay: "0.14s",
    },
    {
      icon:  <IconGlobe size={28} />,
      title: "Delivered With Care",
      desc:  "When the moment arrives, it reaches your recipient by email link — perfectly on time.",
      delay: "0.28s",
    },
    {
      icon:  <IconShield size={28} />,
      title: "Private by Design",
      desc:  "Optional password protection ensures only the right person can read what you have written.",
      delay: "0.42s",
    },
  ];

  return (
    <>
      <StarfieldCanvas />
      <FloatingMotes />

      <div className="splash-root">

        {/* ════════════════════════════════
            HERO SECTION
            ════════════════════════════════ */}
        <section className={`splash-hero ${heroVis ? "hero-vis" : ""}`}>

          {/* Eyebrow */}
          <div className="splash-eyebrow">
            <span className="splash-eyebrow-line" />
            <span className="splash-eyebrow-text">Est. The Present — Delivered to the Future</span>
            <span className="splash-eyebrow-line" />
          </div>

          {/* Animated wax seal entrance */}
          <div className={`splash-seal-wrap ${heroVis ? "seal-entered" : ""}`}>
            <div className="seal-halo seal-halo-1" />
            <div className="seal-halo seal-halo-2" />
            <div className="seal-halo seal-halo-3" />
            <WaxSeal size={110} animated />
          </div>

          {/* Main heading */}
          <h1 className="splash-h1">
            Digital<br />
            <em className="splash-h1-em">Time Capsule</em>
          </h1>

          {/* Tagline */}
          <p className="splash-tagline">
            Seal your words.<br className="br-mobile" />
            <em> Let time deliver them.</em>
          </p>

          {/* Sub copy */}
          <p className="splash-sub">
            Write a message. Choose a moment. Trust it to the vault of time.
            Your words will rest here — untouched, unread — until the world is ready
            to receive them.
          </p>

          {/* CTA Button */}
          <div className="splash-cta-wrap">
            <button
              className={`btn-enter-vault ${btnHovered ? "hovered" : ""}`}
              onClick={() => navigate("/login")}
              onMouseEnter={() => setBtnHovered(true)}
              onMouseLeave={() => setBtnHovered(false)}
              aria-label="Enter the Vault — begin creating your time capsule"
            >
              <span className="btn-ev-seal">
                <WaxSeal size={30} animated={btnHovered} />
              </span>
              <span className="btn-ev-text">Enter the Vault</span>
              <span className="btn-ev-arrow">
                <IconArrowRight size={18} />
              </span>
            </button>
            <p className="splash-cta-note">
              Sign in with Google to create your time capsules.
            </p>
          </div>

          <ScrollIndicator />
        </section>

        {/* ════════════════════════════════
            DIVIDER
            ════════════════════════════════ */}
        <OrnamentDivider />

        {/* ════════════════════════════════
            FEATURES
            ════════════════════════════════ */}
        <section
          ref={featuresRef}
          className={`splash-features ${featuresVis ? "features-vis" : ""}`}
        >
          <div className="splash-section-label">
            <span className="s-label-line" />
            How It Works
            <span className="s-label-line" />
          </div>
          <h2 className="splash-features-h2">
            Every word deserves<br />
            <em>its moment.</em>
          </h2>
          <div className="fcard-grid">
            {FEATURES.map((f, i) => (
              <FeatureCard key={i} {...f} visible={featuresVis} />
            ))}
          </div>
        </section>

        {/* ════════════════════════════════
            DIVIDER
            ════════════════════════════════ */}
        <OrnamentDivider />

        {/* ════════════════════════════════
            BOTTOM CTA
            ════════════════════════════════ */}
        <section
          ref={ctaRef}
          className={`splash-bottom-cta ${ctaVis ? "cta-vis" : ""}`}
        >
          <WaxSeal size={56} />
          <h2 className="splash-bottom-h2">
            Ready to seal a message<br />
            <em>across time?</em>
          </h2>
          <p className="splash-bottom-sub">
            It takes less than two minutes. Your capsule will wait, faithfully,
            until the precise moment you choose.
          </p>
          <button
            className="btn-enter-vault btn-ev-secondary"
            onClick={() => navigate("/login")}
          >
            <span className="btn-ev-text">Begin Now</span>
            <span className="btn-ev-arrow"><IconArrowRight size={17} /></span>
          </button>
        </section>

        {/* Footer */}
        <footer className="splash-footer">
          <div className="sf-inner">
            <WaxSeal size={18} />
            <span>Digital Time Capsule &mdash; Every word deserves its moment.</span>
            <WaxSeal size={18} />
          </div>
        </footer>

      </div>

      {/* ── Scoped styles ── */}
      <style>{`

        @keyframes moteFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(22px, -32px) scale(1.05); }
          66%       { transform: translate(-18px, 18px) scale(0.95); }
        }

        .splash-root {
          position: relative;
          z-index: 1;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* ── Hero ── */
        .splash-hero {
          width: 100%;
          max-width: 800px;
          padding: 80px 24px 60px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0;
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.75s ease, transform 0.75s ease;
        }
        .splash-hero.hero-vis {
          opacity: 1;
          transform: translateY(0);
        }

        /* Eyebrow */
        .splash-eyebrow {
          display: flex;
          align-items: center;
          gap: 14px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.73rem;
          color: rgba(201,168,76,0.62);
          letter-spacing: 0.14em;
          text-transform: uppercase;
          margin-bottom: 36px;
        }
        .splash-eyebrow-line {
          flex: 1;
          max-width: 90px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(201,168,76,0.45), transparent);
        }

        /* Seal entrance */
        .splash-seal-wrap {
          position: relative;
          width: 160px;
          height: 160px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 40px;
          opacity: 0;
          transform: scale(0.3) rotate(-25deg);
          transition: opacity 0.8s cubic-bezier(0.2, 1.1, 0.4, 1) 0.25s,
                      transform 0.8s cubic-bezier(0.2, 1.1, 0.4, 1) 0.25s;
        }
        .splash-seal-wrap.seal-entered {
          opacity: 1;
          transform: scale(1) rotate(0deg);
        }
        .seal-halo {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(201,168,76,0.22);
          animation: splashHaloPulse 4s ease-out infinite;
        }
        .seal-halo-1 { width: 130px; height: 130px; animation-delay: 0s; }
        .seal-halo-2 { width: 168px; height: 168px; animation-delay: 0.55s; border-color: rgba(201,168,76,0.12); }
        .seal-halo-3 { width: 210px; height: 210px; animation-delay: 1.1s;  border-color: rgba(201,168,76,0.05); }
        @keyframes splashHaloPulse {
          0%   { transform: scale(0.88); opacity: 0; }
          35%  { opacity: 1; }
          100% { transform: scale(1.18); opacity: 0; }
        }

        /* Heading */
        .splash-h1 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(3rem, 9vw, 6.2rem);
          font-weight: 700;
          line-height: 1.08;
          color: #F0EAD6;
          letter-spacing: -0.01em;
          margin-bottom: 18px;
        }
        .splash-h1-em {
          font-style: italic;
          background: linear-gradient(135deg, #F0D98A 0%, #C9A84C 45%, #8a6e2a 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          display: block;
        }

        /* Tagline */
        .splash-tagline {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.15rem, 3vw, 1.6rem);
          color: rgba(240,234,214,0.75);
          letter-spacing: 0.03em;
          margin-bottom: 22px;
          font-weight: 400;
        }
        .splash-tagline em {
          font-style: italic;
          color: rgba(201,168,76,0.82);
        }
        .br-mobile { display: none; }
        @media(max-width: 420px) { .br-mobile { display: block; } }

        /* Sub copy */
        .splash-sub {
          font-family: 'Lora', Georgia, serif;
          font-size: 1.02rem;
          color: rgba(240,234,214,0.46);
          line-height: 1.92;
          font-style: italic;
          max-width: 560px;
          margin-bottom: 44px;
        }

        /* CTA button — "Enter the Vault" */
        .splash-cta-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 14px;
          margin-bottom: 48px;
        }

        .btn-enter-vault {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: linear-gradient(135deg, #8B1A1A 0%, #6B1111 55%, #8B1A1A 100%);
          border: 1.5px solid rgba(201,168,76,0.42);
          border-radius: 56px;
          padding: 18px 40px;
          cursor: pointer;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.08rem;
          font-weight: 600;
          color: #F0EAD6;
          letter-spacing: 0.06em;
          transition: transform 0.32s ease, box-shadow 0.32s ease,
                      border-color 0.32s ease, background 0.32s ease;
          box-shadow:
            0 6px 28px rgba(139,26,26,0.45),
            0 0 0 0 rgba(201,168,76,0);
          overflow: hidden;
        }
        .btn-enter-vault::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: linear-gradient(135deg, #C0392B, #8B1A1A);
          opacity: 0;
          transition: opacity 0.32s;
        }
        .btn-enter-vault:hover::before,
        .btn-enter-vault.hovered::before { opacity: 1; }
        .btn-enter-vault:hover,
        .btn-enter-vault.hovered {
          transform: translateY(-3px) scale(1.025);
          border-color: rgba(201,168,76,0.72);
          box-shadow:
            0 12px 40px rgba(139,26,26,0.62),
            0 0 30px rgba(201,168,76,0.18);
        }
        .btn-enter-vault:active { transform: translateY(-1px) scale(0.99); }

        .btn-ev-seal {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          transition: transform 0.32s ease;
        }
        .btn-enter-vault:hover .btn-ev-seal,
        .btn-enter-vault.hovered .btn-ev-seal {
          transform: rotate(-10deg) scale(1.15);
        }
        .btn-ev-text {
          position: relative;
          z-index: 1;
        }
        .btn-ev-arrow {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          color: rgba(240,234,214,0.72);
          transition: transform 0.25s;
        }
        .btn-enter-vault:hover .btn-ev-arrow,
        .btn-enter-vault.hovered .btn-ev-arrow {
          transform: translateX(4px);
        }

        .btn-ev-secondary {
          background: transparent;
          border-color: rgba(201,168,76,0.4);
          color: #C9A84C;
          padding: 15px 36px;
          box-shadow: none;
        }
        .btn-ev-secondary::before { display: none; }
        .btn-ev-secondary:hover {
          background: rgba(201,168,76,0.09);
          border-color: rgba(201,168,76,0.68);
          box-shadow: 0 0 24px rgba(201,168,76,0.14);
        }

        .splash-cta-note {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.78rem;
          color: rgba(240,234,214,0.28);
          font-style: italic;
          letter-spacing: 0.02em;
        }

        /* Scroll indicator */
        .scroll-indicator {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          color: rgba(201,168,76,0.3);
          animation: scrollBob 2.4s ease-in-out infinite;
        }
        .scroll-ind-line {
          width: 1px;
          height: 36px;
          background: linear-gradient(to bottom, transparent, rgba(201,168,76,0.38));
        }
        @keyframes scrollBob {
          0%, 100% { transform: translateY(0); opacity: 0.6; }
          50%       { transform: translateY(8px); opacity: 1; }
        }

        /* ── Ornament Divider ── */
        .orn-divider {
          display: flex;
          align-items: center;
          gap: 18px;
          width: 100%;
          max-width: 680px;
          padding: 0 24px;
          margin: 0 auto 0;
          color: rgba(201,168,76,0.35);
        }
        .orn-div-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(201,168,76,0.22), transparent);
        }

        /* ── Features section ── */
        .splash-features {
          width: 100%;
          max-width: 900px;
          padding: 68px 24px 72px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0;
          opacity: 0;
          transform: translateY(22px);
          transition: opacity 0.65s ease, transform 0.65s ease;
        }
        .splash-features.features-vis {
          opacity: 1;
          transform: translateY(0);
        }

        .splash-section-label {
          display: flex;
          align-items: center;
          gap: 14px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.73rem;
          color: rgba(201,168,76,0.6);
          letter-spacing: 0.15em;
          text-transform: uppercase;
          margin-bottom: 22px;
        }
        .s-label-line {
          flex: 1;
          max-width: 60px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(201,168,76,0.4), transparent);
        }

        .splash-features-h2 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.9rem, 4.5vw, 3rem);
          font-weight: 600;
          color: #F0EAD6;
          text-align: center;
          line-height: 1.22;
          margin-bottom: 52px;
        }
        .splash-features-h2 em {
          font-style: italic;
          background: linear-gradient(135deg, #E2C97E, #C9A84C);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .fcard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          width: 100%;
        }

        .splash-feature-card {
          background: linear-gradient(145deg, #161929, #12152A);
          border: 1px solid rgba(201,168,76,0.16);
          border-radius: 18px;
          padding: 32px 26px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.55s ease, transform 0.55s ease,
                      border-color 0.25s, box-shadow 0.25s;
          cursor: default;
        }
        .splash-feature-card.fcard-vis {
          opacity: 1;
          transform: translateY(0);
        }
        .splash-feature-card:hover {
          border-color: rgba(201,168,76,0.35);
          box-shadow:
            0 8px 36px rgba(0,0,0,0.35),
            0 0 20px rgba(201,168,76,0.07);
          transform: translateY(-4px);
        }

        .fcard-icon {
          color: #C9A84C;
          display: flex;
          align-items: center;
          filter: drop-shadow(0 0 8px rgba(201,168,76,0.35));
        }
        .fcard-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.05rem;
          font-weight: 600;
          color: #F0EAD6;
          letter-spacing: 0.02em;
        }
        .fcard-desc {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.88rem;
          color: rgba(240,234,214,0.46);
          line-height: 1.8;
          font-style: italic;
        }

        /* ── Bottom CTA ── */
        .splash-bottom-cta {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 22px;
          padding: 68px 24px 80px;
          text-align: center;
          opacity: 0;
          transform: translateY(18px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .splash-bottom-cta.cta-vis {
          opacity: 1;
          transform: translateY(0);
        }
        .splash-bottom-h2 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.7rem, 4vw, 2.7rem);
          font-weight: 600;
          color: #F0EAD6;
          line-height: 1.22;
        }
        .splash-bottom-h2 em {
          font-style: italic;
          background: linear-gradient(135deg, #E2C97E, #C9A84C);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .splash-bottom-sub {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.98rem;
          color: rgba(240,234,214,0.44);
          font-style: italic;
          max-width: 480px;
          line-height: 1.85;
        }

        /* ── Footer ── */
        .splash-footer {
          border-top: 1px solid rgba(201,168,76,0.1);
          padding: 24px;
          width: 100%;
          text-align: center;
          background: rgba(13,15,26,0.5);
        }
        .sf-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.78rem;
          color: rgba(201,168,76,0.4);
          letter-spacing: 0.06em;
        }

        /* ── Responsive ── */
        @media(max-width: 600px) {
          .splash-hero { padding: 56px 18px 44px; }
          .fcard-grid { grid-template-columns: 1fr; }
          .btn-enter-vault { padding: 15px 28px; font-size: 0.98rem; }
          .splash-features { padding: 48px 18px 56px; }
          .splash-bottom-cta { padding: 48px 18px 56px; }
        }
      `}</style>
    </>
  );
};

export default SplashPage;
