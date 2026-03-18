// ============================================================
// FIREBASE ADMIN SDK — Backend initialisation
// Uses serviceAccountKey.json for credentials.
// ⚠️  Never commit serviceAccountKey.json to version control.
// ============================================================
const admin = require("firebase-admin");

// Only initialise once (prevents duplicate app error on hot-reload)
if (!admin.apps.length) {
  let credential;

  try {
    // Production: use serviceAccountKey.json file
    const serviceAccount = require("../serviceAccountKey.json");
    credential = admin.credential.cert(serviceAccount);
  } catch {
    // Fallback: use GOOGLE_APPLICATION_CREDENTIALS env var (Vercel/CI)
    credential = admin.credential.applicationDefault();
  }

  admin.initializeApp({ credential });
}

const db = admin.firestore();

module.exports = { admin, db };
