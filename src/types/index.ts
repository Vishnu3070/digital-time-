// ============================================================
// SHARED TYPE DEFINITIONS
// ============================================================

export type DeliveryMethod = "email";

export interface SenderProfile {
  fullName:    string;
  email:       string;
  bio:         string;
  completedAt: string;
}

export interface Capsule {
  senderName?:  string;
  senderEmail?: string;
  senderBio?:   string;
  id:              string;
  title:           string;
  message:         string;
  recipientEmail:  string;
  unlockDate:      string;   // ISO string
  deliveryMethod:  DeliveryMethod;
  issent:          boolean;
  createdAt:       string;   // ISO string
  userId:          string | null;
  hasPassword:     boolean;
  reminderSent?:   boolean;
  creatorEmail?:   string;
  reactions?:      Record<string, number>;
}

export interface FormErrors {
  title?:          string;
  message?:        string;
  recipientEmail?: string;
  unlockDate?:     string;
  password?:       string;
  general?:        string;
}

export interface User {
  uid:         string;
  displayName: string | null;
  email:       string | null;
  photoURL:    string | null;
  isAnonymous: boolean;
}
