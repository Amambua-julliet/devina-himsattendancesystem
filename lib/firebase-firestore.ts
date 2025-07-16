import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
  addDoc,
} from "firebase/firestore"
import { db } from "./firebase-config"

export interface FirestoreResult {
  success: boolean
  data?: any
  error?: string
}

// Generic CRUD operations
export const createDocument = async (collectionName: string, data: any, docId?: string): Promise<FirestoreResult> => {
  try {
    const docData = {
      ...data,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    }

    if (docId) {
      await setDoc(doc(db, collectionName, docId), docData)
      return { success: true, data: { id: docId, ...docData } }
    } else {
      const docRef = await addDoc(collection(db, collectionName), docData)
      return { success: true, data: { id: docRef.id, ...docData } }
    }
  } catch (error: any) {
    console.error(`Error creating document in ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

export const getDocument = async (collectionName: string, docId: string): Promise<FirestoreResult> => {
  try {
    const docRef = doc(db, collectionName, docId)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return {
        success: true,
        data: { id: docSnap.id, ...docSnap.data() },
      }
    } else {
      return { success: false, error: "Document not found" }
    }
  } catch (error: any) {
    console.error(`Error getting document from ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

export const updateDocument = async (collectionName: string, docId: string, data: any): Promise<FirestoreResult> => {
  try {
    const docRef = doc(db, collectionName, docId)
    const updateData = {
      ...data,
      updatedAt: Timestamp.now(),
    }

    await updateDoc(docRef, updateData)
    return { success: true, data: { id: docId, ...updateData } }
  } catch (error: any) {
    console.error(`Error updating document in ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

export const deleteDocument = async (collectionName: string, docId: string): Promise<FirestoreResult> => {
  try {
    await deleteDoc(doc(db, collectionName, docId))
    return { success: true }
  } catch (error: any) {
    console.error(`Error deleting document from ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

export const getCollection = async (collectionName: string, queryConstraints?: any[]): Promise<FirestoreResult> => {
  try {
    let q = collection(db, collectionName)

    if (queryConstraints && queryConstraints.length > 0) {
      q = query(collection(db, collectionName), ...queryConstraints) as any
    }

    const querySnapshot = await getDocs(q)
    const documents = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    return { success: true, data: documents }
  } catch (error: any) {
    console.error(`Error getting collection ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

// Specific helper functions
export const getUsersByRole = async (role: string): Promise<FirestoreResult> => {
  return getCollection("users", [where("role", "==", role)])
}

export const getPendingUsers = async (): Promise<FirestoreResult> => {
  return getCollection("users", [where("isApproved", "==", false)])
}

export const getActiveUsers = async (): Promise<FirestoreResult> => {
  return getCollection("users", [where("isActive", "==", true)])
}
