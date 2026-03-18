/**
 * Firebase Cloud Functions for Digital Time Capsule
 * Uses Firebase Scheduled Functions for automatic delivery (no external cron needed)
 * Uses Nodemailer with Gmail/Outlook/SMTP for email delivery (no Resend needed)
 */

const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { setGlobalOptions } = require("firebase-functions/v2");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();
const db = admin.firestore();

// Regional config
setGlobalOptions({ region: "us-central1" });

/* ============================================================
   EMAIL CONFIGURATION - Uses Gmail/Outlook/Any SMTP
   Set these in Firebase Functions Config:
   firebase functions:config:set email.service="gmail" email.user="your-email@gmail.com" email.pass="your-app-password"
   ============================================================ */
const functions = require("firebase-functions");

function getEmailTransporter() {
  // Try to get from Firebase Config (v1/v2 compat)
  const firebaseConfig = functions.config().email || {};
  
  const service = firebaseConfig.service || process.env.EMAIL_SERVICE || 'gmail';
  const user = firebaseConfig.user || process.env.EMAIL_USER || 'your-email@gmail.com';
  const pass = firebaseConfig.pass || process.env.EMAIL_PASS || 'your-app-password';

  return nodemailer.createTransport({
    service,
    auth: { user, pass }
  });
}

// Helper to get admin secret
function getAdminSecret() {
  return functions.config().admin?.secret || process.env.ADMIN_SECRET || 'your-secret-key';
}

// Alternative: Custom SMTP (Mailgun, SendGrid, etc.)
function getSMTPTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER || 'your-email@gmail.com',
      pass: process.env.SMTP_PASS || 'your-password',
    },
  });
}

/* ============================================================
   EMAIL TEMPLATES
   ============================================================ */
function buildEmailHTML(capsule, senderName, senderEmail, capsuleId) {
  const sealDate = capsule.createdAt?.toDate 
    ? capsule.createdAt.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date(capsule.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  // Link to view the capsule
  const unlockLink = `https://digicapsule.vercel.app/open/${capsuleId}`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>A Time Capsule Has Unlocked For You</title>
</head>
<body style="margin:0; padding:0; font-family:Georgia, 'Times New Roman', serif; background-color:#f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f5f5f5; padding:40px 20px;">
        <tr>
            <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff; border-radius:12px; box-shadow:0 4px 20px rgba(0,0,0,0.1); overflow:hidden;">
                    <!-- Header -->
                    <tr>
                        <td style="background:linear-gradient(135deg, #12152A 0%, #1a1f3d 100%); padding:40px 30px; text-align:center;">
                            <div style="width:80px; height:80px; margin:0 auto 20px; background:#8B1A1A; border-radius:50%; border:4px solid #C9A84C; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 15px rgba(0,0,0,0.3);">
                                <span style="color:#C9A84C; font-size:40px;">✦</span>
                            </div>
                            <h1 style="color:#C9A84C; margin:0; font-size:28px; font-weight:600; letter-spacing:1px;">Digital Time Capsule</h1>
                            <p style="color:rgba(201,168,76,0.7); margin:10px 0 0; font-size:14px; font-style:italic;">Every word deserves its moment</p>
                        </td>
                    </tr>
                    
                    <!-- Sender Info -->
                    <tr>
                        <td style="padding:30px 40px 20px; background-color:#fafafa; border-bottom:1px solid #eee;">
                            <p style="margin:0; color:#666; font-size:14px; line-height:1.6;">
                                <strong style="color:#12152A; font-size:16px;">${senderName || 'Someone'}</strong> sealed a message for you on <strong>${sealDate}</strong>. 
                                The time has come to unlock it.
                            </p>
                        </td>
                    </tr>
                    
                    <!-- Unlock Button -->
                    <tr>
                        <td style="padding:40px; text-align:center;">
                            <h2 style="color:#12152A; margin:0 0 20px; font-size:24px;">
                                ${capsule.title}
                            </h2>
                            <p style="color:#666; font-size:16px; margin-bottom:30px;">
                                A message from the past is waiting for you. Click the button below to break the seal and view its content.
                            </p>
                            <a href="${unlockLink}" 
                               style="display:inline-block; background:linear-gradient(135deg, #8B1A1A 0%, #6B1111 100%); color:#F0EAD6; text-decoration:none; padding:18px 40px; border-radius:50px; font-weight:600; font-size:18px; box-shadow:0 4px 15px rgba(139,26,26,0.3); border: 2px solid #C9A84C;">
                                🔓 Unlock Your Capsule
                            </a>
                        </td>
                    </tr>
                    
                    <!-- Reply CTA -->
                    <tr>
                        <td style="padding:0 40px 30px; text-align:center;">
                            <p style="color:#666; font-size:14px; margin:0 0 15px;">Want to reach out to the sender?</p>
                            <a href="mailto:${senderEmail || ''}?subject=Re: Your Time Capsule - ${capsule.title}" 
                               style="display:inline-block; border:1px solid #C9A84C; color:#12152A; text-decoration:none; padding:10px 25px; border-radius:25px; font-weight:600; font-size:13px;">
                                Reply to ${senderName || 'Sender'}
                            </a>
                        </td>
                    </tr>
                    
                    <!-- Footer -->
                    <tr>
                        <td style="background:#12152A; padding:30px; text-align:center;">
                            <p style="margin:0 0 10px; color:rgba(201,168,76,0.8); font-size:12px;">
                                This message was sent via Digital Time Capsule
                            </p>
                            <p style="margin:0; color:rgba(255,255,255,0.4); font-size:11px;">
                                <a href="https://digicapsule.vercel.app" style="color:#C9A84C; text-decoration:none;">Create your own time capsule</a>
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`.trim();
}

function buildEmailText(capsule, senderName, senderEmail, capsuleId) {
  const sealDate = capsule.createdAt?.toDate 
    ? capsule.createdAt.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date(capsule.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const unlockLink = `https://digicapsule.vercel.app/open/${capsuleId}`;

  return `
🕰️ A TIME CAPSULE IS WAITING FOR YOU 🕰️

${senderName || 'Someone'} sealed a message for you on ${sealDate}.
The time has come to unlock it.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TITLE: ${capsule.title.toUpperCase()}

VIEW YOUR MESSAGE HERE:
${unlockLink}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Want to reply to ${senderName || 'the sender'}?
Email: ${senderEmail || 'N/A'}

---
Sent via Digital Time Capsule
  `.trim();
}

/* ============================================================
   SCHEDULED FUNCTION - Runs every 5 minutes automatically
   No external cron service needed!
   ============================================================ */
exports.deliverDueCapsules = onSchedule({
  schedule: "every 5 minutes",
  retryCount: 3,
  memory: "256MiB",
  timeoutSeconds: 60,
}, async (event) => {
  console.log(`[${new Date().toISOString()}] Starting capsule delivery check...`);

  try {
    const now = admin.firestore.Timestamp.now();
    
    // Query for capsules that are due and not yet sent
    const q = db.collection("capsules")
      .where("unlockDate", "<=", now)
      .where("issent", "==", false);
    
    const snapshot = await q.get();
    
    if (snapshot.empty) {
      console.log("No capsules due for delivery.");
      return;
    }

    console.log(`Found ${snapshot.size} capsule(s) to deliver`);
    
    const transporter = getEmailTransporter();
    const results = [];
    const errors = [];

    // Process each capsule
    for (const docSnapshot of snapshot.docs) {
      const capsule = docSnapshot.data();
      const capsuleId = docSnapshot.id;
      
      try {
        let delivered = false;
        
        // Get sender information
        const senderName = capsule.senderName || capsule.creatorName || 'Someone';
        const senderEmail = capsule.senderEmail || capsule.creatorEmail;

        // Email Delivery (Now default and primary)
        if (capsule.recipientEmail) {
          try {
            const userEmail = functions.config().email?.user || process.env.EMAIL_USER || 'your-email@gmail.com';
            const mailOptions = {
              from: `"Digital Time Capsule" <${userEmail}>`,
              to: capsule.recipientEmail,
              replyTo: senderEmail || userEmail,
              subject: `🕰️ ${senderName} sent you a Time Capsule: "${capsule.title}"`,
              html: buildEmailHTML(capsule, senderName, senderEmail, capsuleId),
              text: buildEmailText(capsule, senderName, senderEmail, capsuleId),
            };

            const info = await transporter.sendMail(mailOptions);
            console.log(`✅ Email sent to ${capsule.recipientEmail} (Message ID: ${info.messageId})`);
            delivered = true;
          } catch (emailErr) {
            console.error(`❌ Email failed for ${capsuleId}:`, emailErr.message);
            errors.push({ capsuleId, error: emailErr.message, type: 'email' });
          }
        }

        // Mark as sent if delivery succeeded
        if (delivered) {
          await docSnapshot.ref.update({ 
            issent: true,
            deliveredAt: admin.firestore.FieldValue.serverTimestamp(),
            deliveredBy: 'firebase-scheduled-function'
          });
          results.push(capsuleId);
        }

      } catch (err) {
        console.error(`❌ Failed to process capsule ${capsuleId}:`, err);
        errors.push({ capsuleId, error: err.message, type: 'general' });
      }
    }

    console.log(`[${new Date().toISOString()}] Delivery complete. Success: ${results.length}, Errors: ${errors.length}`);
    
    if (errors.length > 0) {
      console.error("Delivery errors:", errors);
    }

  } catch (err) {
    console.error("[FATAL] Scheduled delivery job failed:", err);
    throw err; // Let Firebase retry
  }
});

/* ============================================================
   HTTPS API - Create Capsule (Alternative to direct Firestore)
   ============================================================ */
exports.capsules = onRequest(async (req, res) => {
  // CORS
  res.set('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(204).send('');
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { 
      title, message, recipientEmail, 
      unlockDate, senderName, senderEmail, 
      senderBio, creatorEmail, userId 
    } = req.body;

    // Validation
    if (!title || !message || !unlockDate) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (!recipientEmail) {
      return res.status(400).json({ error: "Recipient email required" });
    }

    const payload = {
      title: title.trim(),
      message: message.trim(),
      recipientEmail: recipientEmail?.trim().toLowerCase() || '',
      deliveryMethod: 'email',
      unlockDate: admin.firestore.Timestamp.fromDate(new Date(unlockDate)),
      issent: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      // Sender information for email delivery
      senderName: senderName?.trim() || '',
      senderEmail: senderEmail?.trim().toLowerCase() || '',
      senderBio: senderBio?.trim() || '',
      creatorEmail: creatorEmail?.trim().toLowerCase() || '',
      userId: userId || null,
    };

    const docRef = await db.collection("capsules").add(payload);

    console.log(`✅ Capsule created: ${docRef.id}`);
    
    return res.status(201).json({
      id: docRef.id,
      message: "Capsule sealed successfully",
      willUnlockAt: unlockDate,
    });

  } catch (err) {
    console.error("❌ Capsule creation error:", err);
    return res.status(500).json({ error: err.message });
  }
});

/* ============================================================
   MANUAL TRIGGER - For testing or immediate delivery
   Call: POST /deliverNow (with secret header)
   ============================================================ */
exports.deliverNow = onRequest(async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  
  const secret = req.headers['x-admin-secret'];
  if (secret !== getAdminSecret()) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    // Reuse the same delivery logic
    const now = admin.firestore.Timestamp.now();
    const q = db.collection("capsules").where("unlockDate", "<=", now).where("issent", "==", false);
    const snapshot = await q.get();

    if (snapshot.empty) {
      return res.json({ message: "No capsules to deliver" });
    }

    const transporter = getEmailTransporter();
    const results = [];

    for (const doc of snapshot.docs) {
      const capsule = doc.data();
      const capsuleId = doc.id;
      const senderName = capsule.senderName || 'Someone';
      const senderEmail = capsule.senderEmail || capsule.creatorEmail;

      if (capsule.recipientEmail) {
        const userEmail = functions.config().email?.user || process.env.EMAIL_USER || 'your-email@gmail.com';
        await transporter.sendMail({
          from: `"Digital Time Capsule" <${userEmail}>`,
          to: capsule.recipientEmail,
          replyTo: senderEmail || userEmail,
          subject: `🕰️ ${senderName} sent you a Time Capsule: "${capsule.title}"`,
          html: buildEmailHTML(capsule, senderName, senderEmail, capsuleId),
          text: buildEmailText(capsule, senderName, senderEmail, capsuleId),
        });
        
        await doc.ref.update({ 
          issent: true, 
          deliveredAt: admin.firestore.FieldValue.serverTimestamp() 
        });
        results.push(capsuleId);
      }
    }

    res.json({ delivered: results.length, ids: results });

  } catch (err) {
    console.error("Manual delivery error:", err);
    res.status(500).json({ error: err.message });
  }
});

console.log("✅ Firebase Functions loaded: deliverDueCapsules, capsules, deliverNow");
