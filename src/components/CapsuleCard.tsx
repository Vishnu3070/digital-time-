// ============================================================
// CAPSULE CARD — Dashboard tile showing one sealed capsule
// ============================================================
import React, { useState } from "react";
import type { Capsule } from "../types";
import CountdownTimer from "./CountdownTimer";
import {
  IconLock, IconCheck, IconTrash, IconEnvelope,
  IconScroll, WaxSeal,
} from "./Icons";

interface CapsuleCardProps {
  capsule:   Capsule;
  onDelete:  (id: string) => void;
}

const deliveryLabel: Record<string, string> = {
  email: "Email Link Delivery",
};

const CapsuleCard: React.FC<CapsuleCardProps> = ({ capsule, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  const [deleting,   setDeleting]   = useState(false);

  const isUnlocked = new Date(capsule.unlockDate).getTime() <= Date.now();

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });

  const handleDelete = async () => {
    if (!confirming) { setConfirming(true); return; }
    setDeleting(true);
    try { onDelete(capsule.id); } finally { setDeleting(false); setConfirming(false); }
  };

  return (
    <article className={`capsule-card ${capsule.issent ? "sent" : ""}`}>

      {/* Header row */}
      <div className="cc-header">
        <div className="cc-seal-mini">
          <WaxSeal size={32} />
        </div>
        <div className="cc-title-block">
          <h3 className="cc-title">{capsule.title}</h3>
          <p className="cc-date">Sealed {formatDate(capsule.createdAt)}</p>
        </div>
        {/* Status badge */}
        <span className={`cc-status ${capsule.issent ? "status-sent" : "status-sealed"}`}>
          {capsule.issent ? (
            <><IconCheck size={12} /> Delivered</>
          ) : (
            <><IconLock size={12} /> Sealed</>
          )}
        </span>
      </div>

      {/* Delivery info */}
      <div className="cc-meta-row">
        {/* Method badge */}
        <span className="cc-badge">
          <IconEnvelope size={12} />
          {deliveryLabel[capsule.deliveryMethod] ?? capsule.deliveryMethod}
        </span>

        {/* Recipient */}
        <span className="cc-recipient">
          {capsule.recipientEmail}
        </span>
      </div>

      {/* Message preview */}
      <p className="cc-preview">{capsule.message}</p>

      {/* Divider */}
      <div className="cc-divider" />

      {/* Unlock info */}
      <div className="cc-unlock-row">
        <div className="cc-unlock-label">
          <IconScroll size={13} />
          Unlocks {formatDate(capsule.unlockDate)}
        </div>

        {capsule.issent ? (
          <span className="cc-delivered-tag">
            <IconCheck size={12} />
            Message delivered
          </span>
        ) : (
          <CountdownTimer unlockDate={capsule.unlockDate} compact />
        )}
      </div>

      {/* Delete (only unsent capsules) */}
      {!capsule.issent && !isUnlocked && (
        <div className="cc-actions">
          <button
            className={`btn-delete ${confirming ? "confirming" : ""}`}
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? (
              <span className="btn-spinner-sm" />
            ) : (
              <IconTrash size={14} />
            )}
            {confirming ? "Confirm delete?" : "Delete"}
          </button>
          {confirming && (
            <button className="btn-cancel" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          )}
        </div>
      )}

      <style>{`
        .capsule-card {
          background: linear-gradient(145deg, #161929, #12152A);
          border: 1px solid rgba(201,168,76,0.22);
          border-radius: 16px;
          padding: 24px 26px;
          transition: border-color 0.25s, box-shadow 0.25s, transform 0.25s;
          animation: cardIn 0.4s ease both;
        }
        @keyframes cardIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .capsule-card:hover {
          border-color: rgba(201,168,76,0.42);
          box-shadow: 0 8px 36px rgba(0,0,0,0.35);
          transform: translateY(-2px);
        }
        .capsule-card.sent {
          border-color: rgba(126,205,160,0.2);
          opacity: 0.82;
        }
        .capsule-card.sent:hover {
          border-color: rgba(126,205,160,0.38);
        }

        /* Header */
        .cc-header {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          margin-bottom: 16px;
        }
        .cc-seal-mini { flex-shrink: 0; margin-top: 2px; }
        .cc-title-block { flex: 1; min-width: 0; }
        .cc-title {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.08rem;
          font-weight: 600;
          color: #F0EAD6;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          margin-bottom: 3px;
        }
        .cc-date {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.75rem;
          color: rgba(240,234,214,0.35);
          font-style: italic;
        }

        /* Status badge */
        .cc-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 4px 10px;
          border-radius: 20px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.73rem;
          font-weight: 500;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .status-sealed {
          background: rgba(139,26,26,0.18);
          border: 1px solid rgba(139,26,26,0.4);
          color: #f5a8a8;
        }
        .status-sent {
          background: rgba(126,205,160,0.1);
          border: 1px solid rgba(126,205,160,0.3);
          color: #7ecda0;
        }

        /* Meta row */
        .cc-meta-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 14px;
          flex-wrap: wrap;
        }
        .cc-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 3px 10px;
          background: rgba(201,168,76,0.1);
          border: 1px solid rgba(201,168,76,0.25);
          border-radius: 12px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.73rem;
          color: rgba(201,168,76,0.82);
          flex-shrink: 0;
        }
        .cc-recipient {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.8rem;
          color: rgba(240,234,214,0.45);
          font-style: italic;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        /* Message preview */
        .cc-preview {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.88rem;
          color: rgba(240,234,214,0.42);
          line-height: 1.65;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          font-style: italic;
          margin-bottom: 16px;
        }

        /* Divider */
        .cc-divider {
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(201,168,76,0.14), transparent);
          margin-bottom: 14px;
        }

        /* Unlock row */
        .cc-unlock-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .cc-unlock-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.8rem;
          color: rgba(240,234,214,0.45);
        }
        .cc-delivered-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.77rem;
          color: #7ecda0;
          font-style: italic;
        }

        /* Actions */
        .cc-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px solid rgba(201,168,76,0.08);
        }
        .btn-delete {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 16px;
          background: transparent;
          border: 1px solid rgba(192,57,43,0.35);
          border-radius: 20px;
          color: rgba(192,57,43,0.75);
          font-family: 'Lora', Georgia, serif;
          font-size: 0.8rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-delete:hover:not(:disabled) {
          background: rgba(192,57,43,0.1);
          border-color: rgba(192,57,43,0.6);
          color: #f5a8a8;
        }
        .btn-delete.confirming {
          background: rgba(192,57,43,0.15);
          border-color: rgba(192,57,43,0.6);
          color: #f5a8a8;
        }
        .btn-delete:disabled { opacity: 0.5; cursor: not-allowed; }
        .btn-cancel {
          padding: 7px 14px;
          background: transparent;
          border: 1px solid rgba(240,234,214,0.12);
          border-radius: 20px;
          color: rgba(240,234,214,0.4);
          font-family: 'Lora', Georgia, serif;
          font-size: 0.78rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-cancel:hover {
          border-color: rgba(240,234,214,0.28);
          color: rgba(240,234,214,0.65);
        }
        .btn-spinner-sm {
          display: inline-block;
          width: 12px; height: 12px;
          border: 2px solid rgba(240,234,214,0.2);
          border-top-color: #C9A84C;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </article>
  );
};

export default CapsuleCard;
