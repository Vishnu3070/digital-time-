import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDtKGoY-mg579QVqVXcSBTaSHfTq1FeFwM",
    authDomain: "digicapsule-4eb1d.firebaseapp.com",
    projectId: "digicapsule-4eb1d",
    storageBucket: "digicapsule-4eb1d.firebasestorage.app",
    messagingSenderId: "406931585378",
    appId: "1:406931585378:web:20cadb0089fcdfa2a1543b"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "ChangeMeNow123!";

export default async function handler(req, res) {
    if (req.method !== 'POST') return res.status(405).send('Method not allowed');

    const { capsuleId, password } = req.body;

    if (!capsuleId || !password) {
        return res.status(400).json({ error: "Missing capsuleId or password" });
    }

    try {
        // 1. Auth as Admin to read the password field
        await signInWithEmailAndPassword(auth, "admin@digicapsule.com", ADMIN_PASSWORD);

        // 2. Get the capsule
        const docRef = doc(db, "capsules", capsuleId);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            return res.status(404).json({ error: "Capsule not found" });
        }

        const data = docSnap.data();

        // 3. Verify
        if (data.password === password) {
            return res.status(200).json({
                success: true,
                message: data.message // Return the actual message now that it's unlocked
            });
        } else {
            return res.status(200).json({ success: false });
        }

    } catch (err) {
        console.error("Unlock Error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
}
