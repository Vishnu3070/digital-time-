// ============================================================
// AUTH BAR — Top-right auth status, Google sign-in / sign-out
// ============================================================
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import type { User } from "../types";
import { IconDashboard, IconSignOut, IconSettings, WaxSeal } from "./Icons";

interface AuthBarProps {
  user:            User | null;
  loading:         boolean;
  onSignOut:       () => Promise<void>;
}

const AuthBar: React.FC<AuthBarProps> = ({ user, loading, onSignOut }) => {
  const navigate = useNavigate();

  return (
    <nav className="auth-nav">
      <div className="auth-nav-inner">

        {/* ── Brand / home link ── */}
        <button className="nav-brand" onClick={() => navigate("/")} aria-label="Home">
          <WaxSeal size={26} />
          <span className="nav-brand-text">Digital Time Capsule</span>
        </button>

        {/* ── Right side ── */}
        <div className="auth-nav-right">

          {/* Dashboard link (visible when user is signed in) */}
          {user && (
            <Link to="/dashboard" className="nav-link">
              <IconDashboard size={16} />
              <span>My Capsules</span>
            </Link>
          )}

          {/* Settings link (visible when user is signed in) */}
          {user && (
            <Link to="/settings" className="nav-link">
              <IconSettings size={16} />
              <span>Settings</span>
            </Link>
          )}

          {loading ? (
            <span className="auth-loading-dot" />
          ) : user ? (
            /* ── Signed-in state ── */
            <div className="auth-user-row">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName ?? "User avatar"}
                  className="auth-avatar"
                />
              ) : (
                <span className="auth-avatar-fallback">
                  {(user.displayName ?? user.email ?? "U")[0].toUpperCase()}
                </span>
              )}
              <span className="auth-display-name">
                {user.displayName ?? user.email ?? "User"}
              </span>
              <button
                className="btn-auth btn-auth-signout"
                onClick={onSignOut}
                title="Sign out"
              >
                <IconSignOut size={14} />
              </button>
            </div>
          ) : (
            /* ── Not signed in ── */
            <button
              className="btn-auth btn-auth-signin"
              onClick={() => navigate("/login")}
              title="Sign in to create and manage capsules"
            >
              <span>Sign in</span>
            </button>
          )}
        </div>
      </div>

      <style>{`
        .auth-nav {
          position: sticky;
          top: 0;
          z-index: 100;
          background: rgba(13,15,26,0.90);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border-bottom: 1px solid rgba(201,168,76,0.16);
        }
        .auth-nav-inner {
          max-width: 960px;
          margin: 0 auto;
          padding: 12px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .nav-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          background: none;
          border: none;
          cursor: pointer;
          color: #C9A84C;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1rem;
          font-weight: 600;
          letter-spacing: 0.03em;
          padding: 0;
          transition: opacity 0.2s;
        }
        .nav-brand:hover { opacity: 0.78; }
        .nav-brand-text { display: none; }
        @media(min-width: 480px) { .nav-brand-text { display: inline; } }

        .auth-nav-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.82rem;
          color: rgba(201,168,76,0.78);
          padding: 6px 12px;
          border: 1px solid rgba(201,168,76,0.22);
          border-radius: 20px;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .nav-link:hover {
          color: #C9A84C;
          border-color: rgba(201,168,76,0.5);
          background: rgba(201,168,76,0.07);
        }

        .btn-auth {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border-radius: 20px;
          padding: 7px 16px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.82rem;
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid transparent;
        }
        .btn-auth-signin {
          background: rgba(201,168,76,0.1);
          border-color: rgba(201,168,76,0.3);
          color: #C9A84C;
        }
        .btn-auth-signin:hover:not(:disabled) {
          background: rgba(201,168,76,0.18);
          border-color: rgba(201,168,76,0.55);
        }
        .btn-auth-signin:disabled { opacity: 0.6; cursor: not-allowed; }

        .btn-auth-signout {
          background: transparent;
          border-color: rgba(240,234,214,0.12);
          color: rgba(240,234,214,0.45);
          padding: 7px 10px;
        }
        .btn-auth-signout:hover {
          border-color: rgba(192,57,43,0.45);
          color: #f5a8a8;
          background: rgba(192,57,43,0.08);
        }

        .auth-loading-dot {
          display: inline-block;
          width: 8px; height: 8px;
          border-radius: 50%;
          background: rgba(201,168,76,0.5);
          animation: dotPulse 1.2s ease-in-out infinite;
        }
        @keyframes dotPulse {
          0%, 100% { opacity: 0.4; transform: scale(0.9); }
          50%       { opacity: 1;   transform: scale(1.1); }
        }

        .auth-user-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .auth-avatar {
          width: 28px; height: 28px;
          border-radius: 50%;
          border: 1.5px solid rgba(201,168,76,0.4);
          object-fit: cover;
        }
        .auth-avatar-fallback {
          width: 28px; height: 28px;
          border-radius: 50%;
          background: rgba(201,168,76,0.18);
          border: 1.5px solid rgba(201,168,76,0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 0.75rem;
          color: #C9A84C;
          flex-shrink: 0;
        }
        .auth-display-name {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.82rem;
          color: rgba(240,234,214,0.72);
          max-width: 110px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          display: none;
        }
        @media(min-width: 560px) { .auth-display-name { display: inline; } }

        .btn-spinner-sm {
          display: inline-block;
          width: 13px; height: 13px;
          border: 2px solid rgba(201,168,76,0.25);
          border-top-color: #C9A84C;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </nav>
  );
};

export default AuthBar;
