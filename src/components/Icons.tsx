// ============================================================
// PROFESSIONAL SVG ICON LIBRARY — No emojis, ever.
// Every icon is a hand-crafted inline SVG React component.
// ============================================================
import React from "react";

interface IconProps {
  size?:      number;
  className?: string;
  style?:     React.CSSProperties;
}

/** Scroll / document — Capsule Title */
export const IconScroll: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

/** Quill / pen — Message field */
export const IconQuill: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
    <line x1="16" y1="8" x2="2" y2="22" />
    <line x1="17.5" y1="15" x2="9" y2="15" />
  </svg>
);

/** Envelope — Email field */
export const IconEnvelope: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

/** Calendar — Unlock Date */
export const IconCalendar: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
);

/** Warning triangle — validation errors */
export const IconWarning: React.FC<IconProps> = ({ size = 15, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={{ flexShrink: 0, marginTop: "2px", ...style }} aria-hidden="true">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

/** Filled diamond — decorative separator */
export const IconDiamond: React.FC<IconProps> = ({ size = 10, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"
    className={className} style={style} aria-hidden="true">
    <path d="M12 2 L22 12 L12 22 L2 12 Z" />
  </svg>
);

/** Candle flame — submit button */
export const IconCandle: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M12 2 C12 2 8.5 6.5 8.5 9.5 C8.5 11.43 10.07 13 12 13 C13.93 13 15.5 11.43 15.5 9.5 C15.5 6.5 12 2 12 2 Z"
      fill="rgba(201,168,76,0.55)" stroke="rgba(201,168,76,0.85)" />
    <line x1="12" y1="13" x2="12" y2="15" strokeWidth="1.8" />
    <rect x="9" y="15" width="6" height="7" rx="1" fill="rgba(240,234,214,0.12)" stroke="currentColor" />
  </svg>
);

/** Hourglass — countdown section */
export const IconHourglass: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M5 22h14" />
    <path d="M5 2h14" />
    <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
    <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
  </svg>
);

/** Padlock — "Unlocks On" row */
export const IconLock: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

/** Open padlock — unlocked capsule */
export const IconUnlock: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </svg>
);

/** Refresh / circular arrow — "Seal Another" button */
export const IconRefresh: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
  </svg>
);

/** User ghost — anonymous/guest indicator */
export const IconGhost: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M9 10h.01M15 10h.01" />
    <path d="M12 2a8 8 0 0 1 8 8v10l-2.5-2-2.5 2-2.5-2-2.5 2-2.5-2L5 20V10a8 8 0 0 1 7-7.93" />
  </svg>
);

/** Dashboard / grid — navigation */
export const IconDashboard: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

/** Trash / delete */
export const IconTrash: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);

/** Check mark — delivered status */
export const IconCheck: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/** Arrow left — back navigation */
export const IconArrowLeft: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

/** Key — password field */
export const IconKey: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <circle cx="7.5" cy="15.5" r="5.5" />
    <path d="M21 2l-9.6 9.6" />
    <path d="M15.5 7.5l3 3L22 7l-3-3" />
  </svg>
);

/** Eye — reveal password */
export const IconEye: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

/** Eye-off — hide password */
export const IconEyeOff: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

/** Google "G" logo — sign-in button */
export const IconGoogle: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    className={className} style={style} aria-hidden="true">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

/** Sign out / logout arrow */
export const IconSignOut: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

/** Settings / gear — settings page link */
export const IconSettings: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

/** Star burst — wax seal decorative */
export const IconStar: React.FC<IconProps> = ({ size = 16, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"
    className={className} style={style} aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

/** Heart — reaction button */
export const IconHeart: React.FC<IconProps> = ({ size = 20, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

/** Lightbulb — "wow" reaction */
export const IconBulb: React.FC<IconProps> = ({ size = 20, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <line x1="9" y1="18" x2="15" y2="18" />
    <line x1="10" y1="22" x2="14" y2="22" />
    <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
  </svg>
);

/** Flame — fire reaction */
export const IconFlame: React.FC<IconProps> = ({ size = 20, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);

/** Sparkles — magic/wonder reaction */
export const IconSparkles: React.FC<IconProps> = ({ size = 20, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" />
    <path d="M5 3l.75 2.25L8 6l-2.25.75L5 9l-.75-2.25L2 6l2.25-.75z" />
    <path d="M19 15l.75 2.25L22 18l-2.25.75L19 21l-.75-2.25L16 18l2.25-.75z" />
  </svg>
);

/** Arrow right — CTA navigation */
export const IconArrowRight: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

/** User silhouette — onboarding / profile */
export const IconUser: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

/** Feather / quill pen — letter-writing motif on splash */
export const IconFeather: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
    <line x1="16" y1="8" x2="2" y2="22" />
    <line x1="17" y1="15" x2="9" y2="15" />
  </svg>
);

/** Globe / world — "delivered across time" */
export const IconGlobe: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

/** Chevron down — scroll indicator */
export const IconChevronDown: React.FC<IconProps> = ({ size = 22, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

/** Shield check — trust / security badge */
export const IconShield: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);

/** Clock — time motif */
export const IconClock: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

/** Pen line — "write" or "edit" */
export const IconPen: React.FC<IconProps> = ({ size = 18, className = "", style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    className={className} style={style} aria-hidden="true">
    <line x1="18" y1="2" x2="22" y2="6" />
    <path d="M7.5 20.5 19 9l-4-4L3.5 16.5 2 22z" />
  </svg>
);

/** Large ornate wax seal — central brand mark */
export const WaxSeal: React.FC<{ size?: number; animated?: boolean; className?: string }> = ({
  size = 64, animated = false, className = ""
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100"
    className={`wax-seal-svg ${animated ? "wax-seal-anim" : ""} ${className}`}
    style={{ display: "inline-block", filter: "drop-shadow(0 0 8px rgba(139,26,26,0.6))" }}
    aria-hidden="true">
    <defs>
      <radialGradient id="waxGrad" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#C0392B" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#5a0e0e" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="waxHighlight" cx="35%" cy="30%" r="50%">
        <stop offset="0%" stopColor="#e05a4a" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#8B1A1A" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* Base disc */}
    <circle cx="50" cy="50" r="44" fill="#8B1A1A" />
    <circle cx="50" cy="50" r="44" fill="url(#waxGrad)" />
    <circle cx="50" cy="50" r="44" fill="url(#waxHighlight)" />
    {/* Rim rings */}
    <circle cx="50" cy="50" r="44" fill="none" stroke="#C0392B" strokeWidth="2" opacity="0.5" />
    <circle cx="50" cy="50" r="41" fill="none" stroke="rgba(240,234,214,0.06)" strokeWidth="1" />
    <circle cx="50" cy="50" r="30" fill="none" stroke="rgba(240,234,214,0.13)" strokeWidth="1.5" />
    {/* Eight-pointed star */}
    <path d="M50 24 L53 43 L68 36 L57 50 L68 64 L53 57 L50 76 L47 57 L32 64 L43 50 L32 36 L47 43 Z"
      fill="#E8C4A0" opacity="0.9" />
    {/* Inner gold cross */}
    <path d="M50 38 L51.5 48.5 L62 50 L51.5 51.5 L50 62 L48.5 51.5 L38 50 L48.5 48.5 Z"
      fill="#C9A84C" opacity="0.78" />
    {/* Centre jewel */}
    <circle cx="50" cy="50" r="4.5" fill="#C9A84C" />
    <circle cx="50" cy="50" r="2.5" fill="#E2C97E" opacity="0.82" />
    {/* Wax drip detail */}
    <ellipse cx="50" cy="91" rx="6" ry="3.5" fill="#6B1111" opacity="0.5" />
    <path d="M44 88 Q50 96 56 88" fill="#8B1A1A" opacity="0.4" />
  </svg>
);
