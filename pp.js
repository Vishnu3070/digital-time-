/**
 * pp.js — Digital Time Capsule — Express Server
 *
 * Responsibilities:
 *  • Serve the React production build (dist/)
 *  • POST /api/capsules  — Create & persist a new time capsule
 *  • node-cron job       — Check every minute for capsules to deliver via email
 *
 * Environment variables (see .env.example):
 *  MONGO_URI, PORT, EMAIL_USER, EMAIL_PASS
 */

require('dotenv').config();

const express    = require('express');
const mongoose   = require('mongoose');
const nodemailer = require('nodemailer');
const cron       = require('node-cron');
const cors       = require('cors');
const path       = require('path');

const Capsule    = require('./models/Capsule');

/* ============================================================
   APP SETUP
   ============================================================ */
const app  = express();
const PORT = process.env.PORT || 5000;

/* ---- Middleware ---- */
app.use(cors());
app.use(express.json());

/* ---- Serve React build ---- */
app.use(express.static(path.join(__dirname, 'dist')));

/* ============================================================
   DATABASE CONNECTION
   ============================================================ */
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser:    true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('✅ MongoDB connected successfully.'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1); // Exit — app is useless without a DB
  });

/* ============================================================
   NODEMAILER TRANSPORTER
   ============================================================ */
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Gmail App Password (not account password)
  },
});

// Verify transporter config on startup
transporter.verify((err) => {
  if (err) {
    console.error('⚠️  Email transporter config error:', err.message);
    console.error('   Make sure EMAIL_USER and EMAIL_PASS are set correctly in .env');
  } else {
    console.log('✅ Email transporter is ready.');
  }
});

/* ============================================================
   HELPER — Build the HTML email body
   ============================================================ */
function buildEmailHTML(capsule) {
  const createdStr = new Date(capsule.createdAt).toLocaleDateString('en-US', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  });
  const unlockedStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year:    'numeric',
    month:   'long',
    day:     'numeric',
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Time Capsule Has Unlocked</title>
  <style>
    /* Reset */
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #0D0F1A; }
  </style>
</head>
<body style="background-color:#0D0F1A; margin:0; padding:0;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#0D0F1A;">
    <tr>
      <td align="center" style="padding:40px 10px;">
        <table border="0" cellpadding="0" cellspacing="0" width="600" style="max-width:600px; width:100%;">

          <!-- HEADER -->
          <tr>
            <td align="center" style="
              background: linear-gradient(135deg, #1A1F38 0%, #12152A 100%);
              border: 1px solid rgba(201,168,76,0.35);
              border-bottom: none;
              border-radius: 16px 16px 0 0;
              padding: 40px 40px 32px;
            ">
              <!-- Wax seal circle -->
              <div style="
                width:72px; height:72px; border-radius:50%;
                background:linear-gradient(135deg,#C0392B,#6B1111);
                margin:0 auto 22px;
                display:flex; align-items:center; justify-content:center;
                box-shadow:0 0 24px rgba(139,26,26,0.6);
                font-size:32px; line-height:72px; text-align:center;
              ">🕰️</div>

              <h1 style="
                font-family:Georgia,'Times New Roman',serif;
                font-size:28px; font-weight:700;
                color:#F0EAD6; margin:0 0 10px;
                letter-spacing:-0.01em; line-height:1.2;
              ">Your Time Capsule<br/>Has Unlocked</h1>

              <p style="
                font-family:Georgia,'Times New Roman',serif;
                font-size:14px; color:rgba(201,168,76,0.8);
                margin:0; letter-spacing:0.1em;
                text-transform:uppercase; font-style:italic;
              ">Sealed in Time — Delivered with Purpose</p>
            </td>
          </tr>

          <!-- GOLD DIVIDER LINE -->
          <tr>
            <td style="
              background:#12152A;
              border-left:1px solid rgba(201,168,76,0.35);
              border-right:1px solid rgba(201,168,76,0.35);
              padding:0 40px;
            ">
              <div style="height:2px; background:linear-gradient(90deg,transparent,#C9A84C,transparent);"></div>
            </td>
          </tr>

          <!-- BODY -->
          <tr>
            <td style="
              background:#12152A;
              border-left:1px solid rgba(201,168,76,0.35);
              border-right:1px solid rgba(201,168,76,0.35);
              padding: 36px 40px;
            ">
              <p style="
                font-family:Georgia,'Times New Roman',serif;
                font-size:15px; color:rgba(240,234,214,0.75);
                margin:0 0 24px; line-height:1.8;
                font-style:italic;
              ">
                A message was sealed away for you — and today, time has finally delivered it.
              </p>

              <!-- Capsule Title -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:24px;">
                <tr>
                  <td style="
                    background:rgba(201,168,76,0.07);
                    border:1px solid rgba(201,168,76,0.22);
                    border-radius:10px;
                    padding:18px 24px;
                  ">
                    <p style="
                      font-family:Georgia,'Times New Roman',serif;
                      font-size:11px; color:rgba(201,168,76,0.7);
                      margin:0 0 8px; letter-spacing:0.12em;
                      text-transform:uppercase;
                    ">Capsule Title</p>
                    <p style="
                      font-family:Georgia,'Times New Roman',serif;
                      font-size:20px; font-weight:700;
                      color:#F0EAD6; margin:0; line-height:1.3;
                    ">${capsule.title}</p>
                  </td>
                </tr>
              </table>

              <!-- Message -->
              <p style="
                font-family:Georgia,'Times New Roman',serif;
                font-size:11px; color:rgba(201,168,76,0.7);
                margin:0 0 12px; letter-spacing:0.12em;
                text-transform:uppercase;
              ">Your Message</p>
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom:32px;">
                <tr>
                  <td style="
                    background:rgba(13,15,26,0.6);
                    border:1px solid rgba(201,168,76,0.15);
                    border-left:3px solid #C9A84C;
                    border-radius:0 10px 10px 0;
                    padding:22px 26px;
                  ">
                    <p style="
                      font-family:Georgia,'Times New Roman',serif;
                      font-size:16px; color:#F0EAD6;
                      margin:0; line-height:1.85;
                      white-space:pre-wrap;
                    ">${capsule.message.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>
                  </td>
                </tr>
              </table>

              <!-- Divider -->
              <div style="height:1px; background:linear-gradient(90deg,transparent,rgba(201,168,76,0.2),transparent); margin-bottom:28px;"></div>

              <!-- Meta info -->
              <table border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td style="padding-bottom:12px;">
                    <span style="
                      font-family:Georgia,'Times New Roman',serif;
                      font-size:12px; color:rgba(201,168,76,0.65);
                      letter-spacing:0.08em; text-transform:uppercase;
                    ">📅 Sealed On: </span>
                    <span style="
                      font-family:Georgia,'Times New Roman',serif;
                      font-size:13px; color:rgba(240,234,214,0.6);
                    ">${createdStr}</span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <span style="
                      font-family:Georgia,'Times New Roman',serif;
                      font-size:12px; color:rgba(201,168,76,0.65);
                      letter-spacing:0.08em; text-transform:uppercase;
                    ">🔓 Delivered On: </span>
                    <span style="
                      font-family:Georgia,'Times New Roman',serif;
                      font-size:13px; color:rgba(240,234,214,0.6);
                    ">${unlockedStr}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td align="center" style="
              background:linear-gradient(135deg,#0D0F1A,#12152A);
              border:1px solid rgba(201,168,76,0.2);
              border-top:none;
              border-radius:0 0 16px 16px;
              padding:28px 40px;
            ">
              <p style="
                font-family:Georgia,'Times New Roman',serif;
                font-size:12px; color:rgba(240,234,214,0.35);
                margin:0 0 6px; line-height:1.7;
              ">
                This message was sealed on <strong style="color:rgba(240,234,214,0.5);">${createdStr}</strong>
                and delivered to you today by <strong style="color:rgba(201,168,76,0.6);">Digital Time Capsule</strong>.
              </p>
              <p style="
                font-family:Georgia,'Times New Roman',serif;
                font-size:11px; color:rgba(240,234,214,0.2);
                margin:0; font-style:italic;
              ">Every word deserves its moment.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/* ============================================================
   API ROUTE — POST /api/capsules
   ============================================================ */
app.post('/api/capsules', async (req, res) => {
  try {
    const { title, message, recipientEmail, unlockDate } = req.body;

    /* ---- Server-side validation ---- */
    const errors = [];

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Title is required.');
    }
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      errors.push('Message is required.');
    }
    if (!recipientEmail || typeof recipientEmail !== 'string') {
      errors.push('Recipient email is required.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail)) {
      errors.push('Recipient email is not a valid email address.');
    }
    if (!unlockDate) {
      errors.push('Unlock date is required.');
    } else {
      const unlockMs = new Date(unlockDate).getTime();
      if (isNaN(unlockMs)) {
        errors.push('Unlock date is not a valid date.');
      } else if (unlockMs <= Date.now() + 60 * 1000) {
        errors.push('Unlock date must be at least 1 minute in the future.');
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: errors.join(' '),
        errors,
      });
    }

    /* ---- Persist to MongoDB ---- */
    const capsule = new Capsule({
      title:          title.trim(),
      message:        message.trim(),
      recipientEmail: recipientEmail.trim().toLowerCase(),
      unlockDate:     new Date(unlockDate),
      issent:         false,
    });

    await capsule.save();

    console.log(`📦 Capsule created: "${capsule.title}" → ${capsule.recipientEmail} | Unlocks: ${capsule.unlockDate}`);

    return res.status(201).json({
      success: true,
      message: 'Capsule locked!',
      capsule: {
        id:             capsule._id,
        title:          capsule.title,
        recipientEmail: capsule.recipientEmail,
        unlockDate:     capsule.unlockDate,
        createdAt:      capsule.createdAt,
      },
    });

  } catch (err) {
    console.error('❌ Error creating capsule:', err);

    // Mongoose validation errors
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(' '),
        errors:  messages,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'An internal server error occurred. Please try again.',
    });
  }
});

/* ============================================================
   CRON JOB — Every minute: deliver due capsules
   ============================================================ */
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();

    // Find all capsules that are due and haven't been sent yet
    const dueCapsules = await Capsule.find({
      unlockDate: { $lte: now },
      issent:     false,
    });

    if (dueCapsules.length === 0) return; // Nothing to do this tick

    console.log(`⏰ Cron tick: ${dueCapsules.length} capsule(s) ready to deliver.`);

    for (const capsule of dueCapsules) {
      try {
        // Build and send the email
        await transporter.sendMail({
          from:    `"Digital Time Capsule 🕰️" <${process.env.EMAIL_USER}>`,
          to:      capsule.recipientEmail,
          subject: `🕰️ Your Time Capsule Has Unlocked: "${capsule.title}"`,
          html:    buildEmailHTML(capsule),
        });

        // Mark as sent so we never send it again
        await Capsule.findByIdAndUpdate(capsule._id, { issent: true });

        console.log(`✅ Sent capsule "${capsule.title}" to ${capsule.recipientEmail}`);

      } catch (sendErr) {
        console.error(`❌ Error sending capsule ${capsule._id}:`, sendErr.message);
        // Do NOT mark as sent — we'll retry on the next cron tick
      }
    }
  } catch (err) {
    console.error('❌ Cron job error:', err.message);
  }
});

/* ============================================================
   CATCH-ALL — Serve React app for any unmatched route
   ============================================================ */
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

/* ============================================================
   START SERVER
   ============================================================ */
app.listen(PORT, () => {
  console.log(`🚀 Digital Time Capsule server running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
});
