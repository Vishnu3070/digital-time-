import { initializeApp } from "firebase/app";
import { getFirestore, collection, query, where, getDocs, updateDoc, doc, serverTimestamp, Timestamp } from "firebase/firestore";
import nodemailer from "nodemailer";

const firebaseConfig = {
    apiKey: "AIzaSyDtKGoY-mg579QVqVXcSBTaSHfTq1FeFwM",
    authDomain: "digicapsule-4eb1d.firebaseapp.com",
    projectId: "digicapsule-4eb1d",
    storageBucket: "digicapsule-4eb1d.firebasestorage.app",
    messagingSenderId: "406931585378",
    appId: "1:406931585378:web:20cadb0089fcdfa2a1543b"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Use environment variables for production
const EMAIL_USER = process.env.EMAIL_USER || 'vish37priya@gmail.com';
const EMAIL_PASS = process.env.EMAIL_PASS || 'slcnhngxhkttctar';
const CRON_SECRET = process.env.CRON_SECRET || 'your-cron-secret';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASS,
    }
});

function buildEmailHTML(capsule, capsuleId) {
    const sealDate = new Date(capsule.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    const unlockLink = `https://digicapsule.vercel.app/open/${capsuleId}`;
    const senderName = capsule.senderName || 'Someone';

    return `
    <div style="font-family: Georgia, serif; padding: 20px; color: #12152A;">
        <h1 style="color: #8B1A1A;">🕰️ A Time Capsule Has Unlocked</h1>
        <p><strong>${senderName}</strong> sealed a message for you on ${sealDate}.</p>
        <p>Title: <strong>${capsule.title}</strong></p>
        <div style="margin: 30px 0;">
            <a href="${unlockLink}" style="background: #8B1A1A; color: #F0EAD6; padding: 15px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">
                🔓 Unlock Your Capsule
            </a>
        </div>
        <p style="font-size: 12px; color: #666;">Sent via Digital Time Capsule</p>
    </div>
    `;
}

export default async function handler(req, res) {
    // Basic protection - Vercel sends a special header for crons
    // Or you can use a custom secret
    const authHeader = req.headers.authorization;
    if (process.env.NODE_ENV === 'production' && authHeader !== `Bearer ${CRON_SECRET}`) {
        return res.status(401).json({ error: "Unauthorized" });
    }

    try {
        const now = Timestamp.now();
        const capsulesRef = collection(db, "capsules");
        const q = query(
            capsulesRef, 
            where("unlockDate", "<=", now.toDate().toISOString()), 
            where("issent", "==", false)
        );

        const snapshot = await getDocs(q);
        
        if (snapshot.empty) {
            return res.status(200).json({ status: "success", message: "No capsules due" });
        }

        const stats = { sent: 0, failed: 0 };

        for (const capsuleDoc of snapshot.docs) {
            const capsule = capsuleDoc.data();
            const capsuleId = capsuleDoc.id;

            try {
                await transporter.sendMail({
                    from: `"Digital Time Capsule" <${EMAIL_USER}>`,
                    to: capsule.recipientEmail,
                    replyTo: capsule.senderEmail || EMAIL_USER,
                    subject: `🕰️ ${capsule.senderName || 'Someone'} sent you a Time Capsule: "${capsule.title}"`,
                    html: buildEmailHTML(capsule, capsuleId),
                });

                await updateDoc(doc(db, "capsules", capsuleId), {
                    issent: true,
                    deliveredAt: serverTimestamp()
                });
                stats.sent++;
            } catch (err) {
                console.error(`Failed to send capsule ${capsuleId}:`, err);
                stats.failed++;
            }
        }

        return res.status(200).json({ status: "success", stats });

    } catch (err) {
        console.error("Cron Error:", err);
        return res.status(500).json({ error: err.message });
    }
}
