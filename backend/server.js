import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import admin from "firebase-admin";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// init firebase admin
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
});
const db = admin.firestore();

// sample routes
app.get("/", (req, res) => res.send("Friendly Spillover API running!"));

app.post("/api/notify", async (req, res) => {
  const { message } = req.body;
  console.log("Notification placeholder:", message);
  res.json({ success: true });
});

app.post("/api/payments", async (req, res) => {
  const { projectId, amount } = req.body;
  console.log(`Payment placeholder for ${projectId}: $${amount}`);
  res.json({ success: true });
});

app.listen(process.env.PORT || 5000, () =>
  console.log(`Backend running on port ${process.env.PORT || 5000}`)
);
