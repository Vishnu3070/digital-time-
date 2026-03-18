// ============================================================
// COUNTDOWN TIMER — Reusable display component
// ============================================================
import React from "react";
import { useCountdown } from "../hooks/useCountdown";
import { IconDiamond, IconHourglass } from "./Icons";

interface CountdownTimerProps {
  unlockDate: string;
  compact?:   boolean;  // smaller layout for cards
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({ unlockDate, compact = false }) => {
  const { days, hours, minutes, seconds, total } = useCountdown(unlockDate);

  if (total <= 0) {
    return (
      <div className={`countdown-delivered ${compact ? "compact" : ""}`}>
        <span className="delivered-text">Delivered</span>
      </div>
    );
  }

  const units = compact
    ? [
        { label: "d",  value: days    },
        { label: "h",  value: hours   },
        { label: "m",  value: minutes },
      ]
    : [
        { label: "Days",    value: days    },
        { label: "Hours",   value: hours   },
        { label: "Minutes", value: minutes },
        { label: "Seconds", value: seconds },
      ];

  return (
    <div className={`countdown-root ${compact ? "compact" : ""}`}>
      {!compact && (
        <p className="countdown-heading">
          <IconDiamond size={8} className="gold-diamond" />
          <IconHourglass size={14} className="hourglass-icon" />
          Time Until Unlock
          <IconHourglass size={14} className="hourglass-icon" />
          <IconDiamond size={8} className="gold-diamond" />
        </p>
      )}
      <div className={`countdown-grid ${compact ? "compact-grid" : ""}`}>
        {units.map(({ label, value }) => (
          <div key={label} className={`countdown-unit ${compact ? "compact-unit" : ""}`}>
            <span className="countdown-num">{String(value).padStart(2, "0")}</span>
            <span className="countdown-lbl">{label}</span>
          </div>
        ))}
      </div>

      <style>{`
        .countdown-root { text-align: center; }

        .countdown-heading {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.82rem;
          color: rgba(201,168,76,0.7);
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .gold-diamond   { color: #C9A84C; opacity: 0.7; }
        .hourglass-icon { color: rgba(201,168,76,0.75); }

        .countdown-grid {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .compact-grid {
          gap: 6px;
          justify-content: flex-start;
        }

        .countdown-unit {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: linear-gradient(145deg, #161929, #12152A);
          border: 1px solid rgba(201,168,76,0.2);
          border-radius: 12px;
          padding: 18px 22px;
          min-width: 80px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        }
        .compact-unit {
          padding: 7px 12px;
          min-width: 48px;
          border-radius: 8px;
        }

        .countdown-num {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 2.1rem;
          font-weight: 700;
          line-height: 1;
          margin-bottom: 6px;
          letter-spacing: -0.02em;
          background: linear-gradient(135deg, #E2C97E, #C9A84C);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .compact-unit .countdown-num {
          font-size: 1.15rem;
          margin-bottom: 2px;
        }
        .countdown-lbl {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.68rem;
          color: rgba(240,234,214,0.42);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .countdown-delivered {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.82rem;
          color: #7ecda0;
          font-style: italic;
        }
        .delivered-text::before { content: "— "; }
        .delivered-text::after  { content: " —"; }
      `}</style>
    </div>
  );
};

export default CountdownTimer;
