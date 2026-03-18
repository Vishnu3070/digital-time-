// ============================================================
// SETTINGS PAGE — User Profile Management
// Allows users to view and update their profile information
// ============================================================
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { User } from "../types";
import type { SenderProfile } from "../hooks/useOnboarding";
import { useOnboarding } from "../hooks/useOnboarding";
import {
  WaxSeal, IconUser, IconEnvelope, IconPen,
  IconArrowLeft, IconCheck, IconWarning, IconShield,
} from "../components/Icons";

interface SettingsPageProps {
  user: User | null;
}

interface SettingsForm {
  fullName: string;
  email: string;
  bio: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  bio?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SettingsPage: React.FC<SettingsPageProps> = ({ user }) => {
  const navigate = useNavigate();
  const { profile, saveProfile } = useOnboarding();
  
  const [form, setForm] = useState<SettingsForm>({
    fullName: "",
    email: "",
    bio: "",
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [vis, setVis] = useState(false);

  // Load profile data on mount
  useEffect(() => {
    if (profile) {
      setForm({
        fullName: profile.fullName || "",
        email: profile.email || "",
        bio: profile.bio || "",
      });
    } else if (user) {
      // Pre-fill from user object if available
      setForm(prev => ({
        ...prev,
        fullName: user.displayName || "",
        email: user.email || "",
      }));
    }
    
    // Entrance animation
    const t = setTimeout(() => setVis(true), 80);
    return () => clearTimeout(t);
  }, [profile, user]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!form.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    }
    
    if (!form.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!EMAIL_RE.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (form.bio && form.bio.length > 200) {
      newErrors.bio = "Bio must be 200 characters or less";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setSaving(true);
    setSaveSuccess(false);
    
    try {
      const updatedProfile: SenderProfile = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        bio: form.bio.trim(),
        completedAt: new Date().toISOString(),
      };
      
      saveProfile(updatedProfile);
      setSaveSuccess(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: keyof SettingsForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    // Clear success message when user makes changes
    if (saveSuccess) {
      setSaveSuccess(false);
    }
  };

  return (
    <div className={`settings-root ${vis ? "settings-vis" : ""}`}>
      {/* Header */}
      <header className="settings-header">
        <button className="settings-back" onClick={() => navigate(-1)}>
          <IconArrowLeft size={18} />
          <span>Back</span>
        </button>
        <div className="settings-title-row">
          <WaxSeal size={44} />
          <div>
            <h1 className="settings-h1">Settings</h1>
            <p className="settings-subtitle">Manage your profile and account</p>
          </div>
        </div>
      </header>

      {/* Account Info Card */}
      <section className="settings-section">
        <div className="settings-section-header">
          <IconShield size={18} />
          <h2>Account Information</h2>
        </div>
        <div className="settings-account-card">
          <div className="settings-avatar">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Profile" />
            ) : (
              <span>{(user?.displayName?.[0] || user?.email?.[0] || "U").toUpperCase()}</span>
            )}
          </div>
          <div className="settings-account-details">
            <p className="settings-account-name">{user?.displayName || "User"}</p>
            <p className="settings-account-email">{user?.email || "No email provided"}</p>
            <p className="settings-account-id">User ID: {user?.uid?.slice(0, 8)}...</p>
          </div>
        </div>
      </section>

      {/* Profile Form */}
      <section className="settings-section">
        <div className="settings-section-header">
          <IconUser size={18} />
          <h2>Profile Details</h2>
        </div>
        
        <form className="settings-form" onSubmit={handleSubmit}>
          {/* Full Name Field */}
          <div className="settings-field">
            <label className="settings-label">
              <IconUser size={16} />
              Full Name
              <span className="settings-required">*</span>
            </label>
            <input
              type="text"
              className={`settings-input ${errors.fullName ? "settings-input-error" : ""}`}
              value={form.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              placeholder="Your full name"
            />
            {errors.fullName && (
              <span className="settings-error">
                <IconWarning size={14} />
                {errors.fullName}
              </span>
            )}
          </div>

          {/* Email Field */}
          <div className="settings-field">
            <label className="settings-label">
              <IconEnvelope size={16} />
              Email Address
              <span className="settings-required">*</span>
            </label>
            <input
              type="email"
              className={`settings-input ${errors.email ? "settings-input-error" : ""}`}
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="your@email.com"
            />
            {errors.email && (
              <span className="settings-error">
                <IconWarning size={14} />
                {errors.email}
              </span>
            )}
          </div>

          {/* Bio Field */}
          <div className="settings-field">
            <label className="settings-label">
              <IconPen size={16} />
              Bio / Introduction
              <span className="settings-optional">(optional)</span>
            </label>
            <textarea
              className={`settings-textarea ${errors.bio ? "settings-input-error" : ""}`}
              value={form.bio}
              onChange={(e) => handleChange("bio", e.target.value)}
              placeholder="A short introduction shown to capsule recipients..."
              rows={3}
              maxLength={200}
            />
            <div className="settings-char-count">
              {form.bio.length}/200 characters
            </div>
            {errors.bio && (
              <span className="settings-error">
                <IconWarning size={14} />
                {errors.bio}
              </span>
            )}
          </div>

          {/* Success Message */}
          {saveSuccess && (
            <div className="settings-success">
              <IconCheck size={16} />
              <span>Profile saved successfully!</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="settings-actions">
            <button
              type="button"
              className="settings-btn settings-btn-secondary"
              onClick={() => navigate("/dashboard")}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="settings-btn settings-btn-primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <span className="settings-spinner" />
                  Saving...
                </>
              ) : (
                <>
                  <IconCheck size={16} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Scoped Styles */}
      <style>{`
        .settings-root {
          position: relative;
          z-index: 1;
          max-width: 640px;
          margin: 0 auto;
          padding: 32px 24px 80px;
          opacity: 0;
          transform: translateY(20px);
          transition: opacity 0.5s ease, transform 0.5s ease;
        }
        .settings-root.settings-vis {
          opacity: 1;
          transform: translateY(0);
        }

        .settings-header {
          margin-bottom: 40px;
        }
        .settings-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: none;
          color: rgba(201,168,76,0.6);
          font-family: 'Lora', Georgia, serif;
          font-size: 0.9rem;
          cursor: pointer;
          padding: 8px 0;
          margin-bottom: 16px;
          transition: color 0.2s;
        }
        .settings-back:hover {
          color: #C9A84C;
        }
        .settings-title-row {
          display: flex;
          align-items: center;
          gap: 20px;
        }
        .settings-h1 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: clamp(1.8rem, 4vw, 2.4rem);
          font-weight: 700;
          color: #F0EAD6;
          margin: 0;
        }
        .settings-subtitle {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.95rem;
          color: rgba(240,234,214,0.5);
          margin: 6px 0 0;
          font-style: italic;
        }

        .settings-section {
          background: linear-gradient(145deg, #161929 0%, #12152A 100%);
          border: 1px solid rgba(201,168,76,0.15);
          border-radius: 16px;
          padding: 28px;
          margin-bottom: 28px;
        }
        .settings-section-header {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #C9A84C;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(201,168,76,0.1);
        }
        .settings-section-header h2 {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.2rem;
          font-weight: 600;
          color: #F0EAD6;
          margin: 0;
        }

        .settings-account-card {
          display: flex;
          align-items: center;
          gap: 18px;
        }
        .settings-avatar {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(201,168,76,0.2), rgba(201,168,76,0.05));
          border: 2px solid rgba(201,168,76,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          flex-shrink: 0;
        }
        .settings-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .settings-avatar span {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 1.5rem;
          color: #C9A84C;
        }
        .settings-account-name {
          font-family: 'Lora', Georgia, serif;
          font-size: 1.1rem;
          color: #F0EAD6;
          margin: 0 0 4px;
        }
        .settings-account-email {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.9rem;
          color: rgba(240,234,214,0.6);
          margin: 0 0 4px;
        }
        .settings-account-id {
          font-family: 'Lora', Georgia, serif;
          font-size: 0.75rem;
          color: rgba(240,234,214,0.35);
          margin: 0;
        }

        .settings-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .settings-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .settings-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.9rem;
          color: rgba(240,234,214,0.8);
        }
        .settings-required {
          color: #C9A84C;
          margin-left: 4px;
        }
        .settings-optional {
          color: rgba(240,234,214,0.4);
          font-size: 0.8rem;
          margin-left: 6px;
          font-style: italic;
        }
        .settings-input,
        .settings-textarea {
          background: rgba(13,15,26,0.6);
          border: 1.5px solid rgba(201,168,76,0.2);
          border-radius: 10px;
          padding: 12px 16px;
          color: #F0EAD6;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.95rem;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .settings-input:focus,
        .settings-textarea:focus {
          outline: none;
          border-color: rgba(201,168,76,0.5);
          box-shadow: 0 0 0 3px rgba(201,168,76,0.08);
        }
        .settings-input-error {
          border-color: rgba(192,57,43,0.5);
        }
        .settings-textarea {
          resize: vertical;
          min-height: 80px;
        }
        .settings-char-count {
          text-align: right;
          font-size: 0.75rem;
          color: rgba(240,234,214,0.4);
        }
        .settings-hint {
          font-size: 0.8rem;
          color: rgba(240,234,214,0.4);
          margin: 0;
          font-style: italic;
        }
        .settings-error {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #f5a8a8;
          font-size: 0.85rem;
        }

        .settings-success {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(39,174,96,0.12);
          border: 1px solid rgba(39,174,96,0.3);
          border-radius: 10px;
          padding: 14px 18px;
          color: #6fcf97;
        }

        .settings-actions {
          display: flex;
          gap: 12px;
          margin-top: 8px;
        }
        .settings-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 10px;
          font-family: 'Lora', Georgia, serif;
          font-size: 0.95rem;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }
        .settings-btn-primary {
          background: linear-gradient(135deg, rgba(201,168,76,0.2), rgba(201,168,76,0.1));
          border: 1.5px solid rgba(201,168,76,0.4);
          color: #C9A84C;
        }
        .settings-btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, rgba(201,168,76,0.3), rgba(201,168,76,0.15));
          border-color: rgba(201,168,76,0.6);
        }
        .settings-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .settings-btn-secondary {
          background: transparent;
          border: 1.5px solid rgba(240,234,214,0.15);
          color: rgba(240,234,214,0.6);
        }
        .settings-btn-secondary:hover {
          border-color: rgba(240,234,214,0.3);
          color: rgba(240,234,214,0.8);
        }

        .settings-spinner {
          display: inline-block;
          width: 14px;
          height: 14px;
          border: 2px solid rgba(201,168,76,0.3);
          border-top-color: #C9A84C;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 480px) {
          .settings-root {
            padding: 20px 16px 60px;
          }
          .settings-section {
            padding: 20px;
          }
          .settings-actions {
            flex-direction: column;
          }
          .settings-account-card {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};

export default SettingsPage;
