// ============================================================
// DASHBOARD PAGE — User's capsules, queried from Firestore
// (falls back gracefully to demo data when Firebase unavailable)
// ============================================================
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { Capsule, User } from "../types";
import CapsuleCard from "../components/CapsuleCard";
import { WaxSeal, IconDashboard, IconWarning, IconCandle } from "../components/Icons";

import { db } from "../firebase/firebaseClient";
import {
  deleteDoc, doc
} from "firebase/firestore";

interface DashboardProps {
  user: User | null;
}

const DEMO_CAPSULES: Capsule[] = [
  {
    id: "demo-1",
    title: "A Letter to My Future Self",
    message: "By the time you read this, I hope you have found the courage you were looking for…",
    recipientEmail: "future@example.com",
    deliveryMethod: "email",
    unlockDate: new Date(Date.now() + 86_400_000 * 365).toISOString(),
    issent: false,
    createdAt: new Date(Date.now() - 86_400_000 * 3).toISOString(),
    userId: null,
    hasPassword: false,
    reminderSent: false,
  },
  {
    id: "demo-2",
    title: "Birthday Surprise 2028",
    message: "Happy birthday! This was hidden three years ago, on a rainy Tuesday evening…",
    recipientEmail: "friend@example.com",
    deliveryMethod: "email",
    unlockDate: new Date(Date.now() + 86_400_000 * 1095).toISOString(),
    issent: false,
    createdAt: new Date(Date.now() - 86_400_000 * 10).toISOString(),
    userId: null,
    hasPassword: true,
    reminderSent: false,
  },
  {
    id: "demo-3",
    title: "Memories of 2024",
    message: "The year everything changed. You made it through — and that matters more than you know.",
    recipientEmail: "family@example.com",
    deliveryMethod: "email",
    unlockDate: new Date(Date.now() - 86_400_000 * 2).toISOString(),
    issent: true,
    createdAt: new Date(Date.now() - 86_400_000 * 30).toISOString(),
    userId: null,
    hasPassword: false,
    reminderSent: true,
  },
];

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [capsules, setCapsules] = useState<Capsule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "sealed" | "delivered">("all");
  const navigate = useNavigate();

  const loadCapsules = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const { db } = await import("../firebase/firebaseClient");
      const { collection, query, where, getDocs, orderBy } = await import("firebase/firestore");

      const q = query(
        collection(db, "capsules"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
      );

      const querySnapshot = await getDocs(q);
      const fetched: Capsule[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Reliability check for Firestore Timestamps
        const toISO = (ts: any) => {
          if (!ts) return new Date().toISOString();
          if (ts.toDate) return ts.toDate().toISOString();
          if (ts instanceof Date) return ts.toISOString();
          return String(ts);
        };

        fetched.push({
          ...data,
          id: doc.id,
          unlockDate: toISO(data.unlockDate),
          createdAt: toISO(data.createdAt),
        } as Capsule);
      });

      setCapsules(fetched);
    } catch (err) {
      console.error("Firestore Load Error:", err);
      // Offline / demo mode
      setCapsules(DEMO_CAPSULES);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { loadCapsules(); }, [loadCapsules]);

  const handleDelete = useCallback(async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this capsule forever?")) return;

    // Optimistic remove
    setCapsules(prev => prev.filter(c => c.id !== id));

    try {
      const docRef = doc(db, "capsules", id);
      await deleteDoc(docRef);
      console.log("Capsule deleted successfully");
    } catch (err) {
      console.error("Delete Error:", err);
      alert("Failed to delete capsule. Please try again.");
      loadCapsules();
    }
  }, [loadCapsules]);

  const filtered = capsules.filter(c => {
    if (filter === "sealed") return !c.issent;
    if (filter === "delivered") return c.issent;
    return true;
  });

  const sealed = capsules.filter(c => !c.issent).length;
  const delivered = capsules.filter(c => c.issent).length;

  return (
    <div className="dashboard">

      {/* Header */}
      <header className="dash-header">
        <div className="dash-title-row">
          <WaxSeal size={40} />
          <div>
            <h1 className="dash-h1">My Capsules</h1>
            <p className="dash-sub">
              {user?.isAnonymous
                ? "Capsules sealed in this session."
                : `Sealed by ${user?.displayName ?? user?.email ?? "you"}.`}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="dash-stats">
          <div className="stat-pill">
            <span className="stat-num">{capsules.length}</span>
            <span className="stat-lbl">Total</span>
          </div>
          <div className="stat-pill sealed-stat">
            <span className="stat-num">{sealed}</span>
            <span className="stat-lbl">Sealed</span>
          </div>
          <div className="stat-pill delivered-stat">
            <span className="stat-num">{delivered}</span>
            <span className="stat-lbl">Delivered</span>
          </div>
        </div>
      </header>

      {/* Filter bar */}
      <div className="filter-bar">
        {(["all", "sealed", "delivered"] as const).map(f => (
          <button key={f} className={`filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}>
            {f === "all" ? "All" : f === "sealed" ? "Sealed" : "Delivered"}
          </button>
        ))}

        <button className="btn-new-capsule" onClick={() => navigate("/")}>
          <IconCandle size={15} />
          New Capsule
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="dash-loading">
          <div className="dash-spinner" />
          <p>Loading your capsules…</p>
        </div>
      ) : error ? (
        <div className="dash-error" role="alert">
          <IconWarning size={18} />
          {error}
          <button className="btn-retry" onClick={loadCapsules}>Retry</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="dash-empty">
          <WaxSeal size={64} />
          <h2 className="empty-h2">
            {filter === "all" ? "No capsules yet." : `No ${filter} capsules.`}
          </h2>
          <p className="empty-sub">
            {filter === "all"
              ? "Seal your first message to the future — it only takes a moment."
              : `You have no ${filter} capsules at the moment.`}
          </p>
          {filter === "all" && (
            <button className="btn-create" onClick={() => navigate("/")}>
              <IconDashboard size={15} />
              Create Your First Capsule
            </button>
          )}
        </div>
      ) : (
        <div className="capsule-grid">
          {filtered.map((capsule, i) => (
            <div key={capsule.id} style={{ animationDelay: `${i * 0.07}s` }}>
              <CapsuleCard capsule={capsule} onDelete={handleDelete} />
            </div>
          ))}
        </div>
      )}

      <style>{`
        .dashboard {
          max-width: 900px; margin: 0 auto; padding: 40px 20px 80px;
          animation: dashIn 0.5s ease both;
        }
        @keyframes dashIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Header */
        .dash-header { margin-bottom: 32px; }
        .dash-title-row {
          display: flex; align-items: center; gap: 18px; margin-bottom: 24px;
        }
        .dash-h1 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.8rem, 4vw, 2.6rem);
          font-weight: 600; color: #F0EAD6; margin-bottom: 4px;
        }
        .dash-sub {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.88rem; color: rgba(240,234,214,0.42); font-style: italic;
        }

        /* Stats */
        .dash-stats {
          display: flex; gap: 12px; flex-wrap: wrap;
        }
        .stat-pill {
          display: flex; flex-direction: column; align-items: center;
          padding: 14px 22px;
          background: linear-gradient(145deg, #161929, #12152A);
          border: 1px solid rgba(201,168,76,0.2); border-radius: 12px;
          min-width: 80px;
        }
        .sealed-stat    { border-color: rgba(139,26,26,0.35); }
        .delivered-stat { border-color: rgba(126,205,160,0.25); }
        .stat-num {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.8rem; font-weight: 700;
          background: linear-gradient(135deg, #E2C97E, #C9A84C);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          line-height: 1; margin-bottom: 4px;
        }
        .stat-lbl {
          font-family: 'Lora', Georgia, serif; font-size: 0.72rem;
          color: rgba(240,234,214,0.38); letter-spacing: 0.08em; text-transform: uppercase;
        }

        /* Filter bar */
        .filter-bar {
          display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
          margin-bottom: 28px; padding-bottom: 18px;
          border-bottom: 1px solid rgba(201,168,76,0.1);
        }
        .filter-btn {
          padding: 8px 18px;
          background: transparent;
          border: 1px solid rgba(201,168,76,0.18); border-radius: 20px;
          font-family: 'Lora', Georgia, serif; font-size: 0.83rem;
          color: rgba(240,234,214,0.45); cursor: pointer; transition: all 0.2s;
        }
        .filter-btn:hover { border-color: rgba(201,168,76,0.42); color: rgba(240,234,214,0.75); }
        .filter-btn.active {
          background: rgba(201,168,76,0.12); border-color: rgba(201,168,76,0.5); color: #C9A84C;
        }
        .btn-new-capsule {
          margin-left: auto;
          display: inline-flex; align-items: center; gap: 7px;
          padding: 8px 20px;
          background: linear-gradient(135deg, rgba(139,26,26,0.3), rgba(107,17,17,0.22));
          border: 1px solid rgba(201,168,76,0.38); border-radius: 20px;
          font-family: 'Lora', Georgia, serif; font-size: 0.83rem;
          color: #C9A84C; cursor: pointer; transition: all 0.2s;
        }
        .btn-new-capsule:hover {
          background: linear-gradient(135deg, rgba(139,26,26,0.45), rgba(107,17,17,0.35));
          border-color: rgba(201,168,76,0.6);
          box-shadow: 0 0 16px rgba(139,26,26,0.3);
        }

        /* Grid */
        .capsule-grid {
          display: grid; gap: 18px;
          grid-template-columns: 1fr;
        }
        @media(min-width: 640px) {
          .capsule-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media(min-width: 900px) {
          .capsule-grid { grid-template-columns: repeat(2, 1fr); }
        }

        /* Loading */
        .dash-loading {
          text-align: center; padding: 64px 24px;
          color: rgba(240,234,214,0.38);
          font-family: 'Lora', Georgia, serif; font-size: 0.92rem; font-style: italic;
          display: flex; flex-direction: column; align-items: center; gap: 18px;
        }
        .dash-spinner {
          width: 36px; height: 36px;
          border: 3px solid rgba(201,168,76,0.15);
          border-top-color: #C9A84C; border-radius: 50%;
          animation: spin 0.9s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Error */
        .dash-error {
          display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
          background: rgba(139,26,26,0.15); border: 1px solid rgba(192,57,43,0.38);
          border-radius: 10px; padding: 16px 20px;
          font-family: 'Lora', Georgia, serif; font-size: 0.9rem; color: #f5a8a8;
        }
        .btn-retry {
          margin-left: auto; padding: 6px 16px;
          background: transparent; border: 1px solid rgba(192,57,43,0.45);
          border-radius: 16px; color: #f5a8a8; font-family: 'Lora', Georgia, serif;
          font-size: 0.8rem; cursor: pointer; transition: all 0.2s;
        }
        .btn-retry:hover { background: rgba(192,57,43,0.12); }

        /* Empty state */
        .dash-empty {
          text-align: center; padding: 72px 24px;
          display: flex; flex-direction: column; align-items: center; gap: 16px;
        }
        .empty-h2 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.5rem; font-weight: 600; color: #F0EAD6;
        }
        .empty-sub {
          font-family: 'Lora', Georgia, serif; font-size: 0.92rem;
          color: rgba(240,234,214,0.38); font-style: italic;
          max-width: 400px; line-height: 1.75;
        }
        .btn-create {
          margin-top: 8px;
          display: inline-flex; align-items: center; gap: 8px;
          padding: 12px 28px;
          background: linear-gradient(135deg, rgba(139,26,26,0.28), rgba(107,17,17,0.2));
          border: 1.5px solid rgba(201,168,76,0.38); border-radius: 50px;
          font-family: 'Playfair Display', Georgia, serif; font-size: 0.95rem;
          font-weight: 600; color: #C9A84C; cursor: pointer; transition: all 0.25s;
        }
        .btn-create:hover {
          border-color: rgba(201,168,76,0.65);
          box-shadow: 0 0 20px rgba(201,168,76,0.13); transform: translateY(-2px);
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
