// app/api/verify-firebase/route.ts
import { adminDb } from "@/lib/firebase-admin";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    // Test a simple Firestore operation
    const testDoc = await adminDb.collection("test").doc("test").get();
    return NextResponse.json({ 
      status: "success", 
      message: "Firebase Admin is working",
      testDoc: testDoc.exists 
    });
  } catch (error) {
    console.error("Firebase Admin verification failed:", error);
    return NextResponse.json(
      { status: "error", message: "Firebase Admin verification failed" },
      { status: 500 }
    );
  }
}