// lib/verify-firebase.ts
import { adminDb } from "./firebase-admin";

export async function verifyFirebaseConnection() {
  try {
    // Test a simple read operation
    const testDoc = await adminDb.collection('test').doc('test').get();
    return {
      success: true,
      message: 'Firebase Admin connection verified',
      testDocExists: testDoc.exists
    };
  } catch (error) {
    console.error('Firebase verification error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}