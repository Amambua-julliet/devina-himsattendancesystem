// lib/firebase-admin.ts
import * as admin from "firebase-admin";

// Check if Firebase Admin is already initialized
if (!admin.apps.length) {
  try {
    // Verify service account key exists
    if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_KEY is missing in environment variables");
    }

    // Parse the service account key
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);

    // Initialize Firebase Admin
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: serviceAccount.project_id,
        clientEmail: serviceAccount.client_email,
        privateKey: serviceAccount.private_key.replace(/\\n/g, '\n'),
      }),
      databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    });

    console.log("✅ Firebase Admin initialized successfully");
  } catch (error) {
    console.error("❌ Firebase Admin initialization failed:", error);
    throw new Error("Failed to initialize Firebase Admin SDK. Check server logs for details.");
  }
}

export const adminDb = admin.firestore();
export const adminAuth = admin.auth();
export const adminTimestamp = admin.firestore.Timestamp;
export const FieldPath = admin.firestore.FieldPath;