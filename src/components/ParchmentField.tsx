// ============================================================
// PARCHMENT FIELD — Styled input wrapper with label, icon,
// error, and hint. Consistent across all form pages.
// ============================================================
import React from "react";
import { IconWarning } from "./Icons";

interface ParchmentFieldProps {
  label:    string;
  icon:     React.ReactNode;
  error?:   string;
  hint?:    string;
  index?:   number;
  children: React.ReactNode;
}

const ParchmentField: React.FC<ParchmentFieldProps> = ({
  label, icon, error, hint, index = 0, children,
}) => (
  <div className="p-field" style={{ animationDelay: `${0.08 + index * 0.07}s` }}>
    <label className="p-label">
      <span className="p-icon">{icon}</span>
      {label}
    </label>
    <div className={`p-input-wrap ${error ? "has-error" : ""}`}>
      {children}
    </div>
    {error && (
      <p className="p-error" role="alert">
        <IconWarning size={14} />
        {error}
      </p>
    )}
    {hint && !error && <p className="p-hint">{hint}</p>}

    <style>{`
      .p-field {
        animation: pFieldSlide 0.42s ease both;
      }
      @keyframes pFieldSlide {
        from { opacity: 0; transform: translateY(14px); }
        to   { opacity: 1; transform: translateY(0); }
      }

      .p-label {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: 'Playfair Display', Georgia, serif;
        font-size: 0.87rem;
        font-weight: 600;
        color: #C9A84C;
        letter-spacing: 0.07em;
        text-transform: uppercase;
        margin-bottom: 10px;
        user-select: none;
      }
      .p-icon {
        display: flex;
        align-items: center;
        color: rgba(201,168,76,0.78);
      }

      .p-input-wrap {
        position: relative;
        border-radius: 12px;
        background: linear-gradient(145deg, #161929, #12152A);
        border: 1px solid rgba(201,168,76,0.25);
        box-shadow: inset 0 2px 8px rgba(0,0,0,0.35);
        transition: border-color 0.25s, box-shadow 0.25s;
        overflow: hidden;
      }
      .p-input-wrap:focus-within {
        border-color: rgba(201,168,76,0.58);
        box-shadow:
          inset 0 2px 8px rgba(0,0,0,0.35),
          0 0 18px rgba(201,168,76,0.11),
          0 0 0 1px rgba(201,168,76,0.18);
      }
      .p-input-wrap.has-error {
        border-color: rgba(192,57,43,0.52);
        box-shadow: inset 0 2px 8px rgba(0,0,0,0.35), 0 0 12px rgba(192,57,43,0.1);
      }

      .p-error {
        margin-top: 8px;
        font-family: 'Lora', Georgia, serif;
        font-size: 0.83rem;
        color: #f5a8a8;
        display: flex;
        align-items: flex-start;
        gap: 7px;
        animation: pFadeIn 0.22s ease;
        line-height: 1.5;
      }
      .p-hint {
        margin-top: 6px;
        font-family: 'Lora', Georgia, serif;
        font-size: 0.79rem;
        color: rgba(240,234,214,0.33);
        font-style: italic;
        line-height: 1.5;
      }
      @keyframes pFadeIn {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
    `}</style>
  </div>
);

export default ParchmentField;
