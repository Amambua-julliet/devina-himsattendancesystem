import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  onSnapshot,
  type Timestamp,
} from "firebase/firestore"
import { db } from "./firebase-config"

// Generic Firestore operations
export const createDocument = async (collectionName: string, data: any) => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { success: true, id: docRef.id }
  } catch (error) {
    console.error(`Error creating document in ${collectionName}:`, error)
    return { success: false, error: `Failed to create ${collectionName}` }
  }
}

export const updateDocument = async (collectionName: string, docId: string, data: any) => {
  try {
    await updateDoc(doc(db, collectionName, docId), {
      ...data,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error(`Error updating document in ${collectionName}:`, error)
    return { success: false, error: `Failed to update ${collectionName}` }
  }
}

export const deleteDocument = async (collectionName: string, docId: string) => {
  try {
    await deleteDoc(doc(db, collectionName, docId))
    return { success: true }
  } catch (error) {
    console.error(`Error deleting document from ${collectionName}:`, error)
    return { success: false, error: `Failed to delete ${collectionName}` }
  }
}

export const getDocument = async (collectionName: string, docId: string) => {
  try {
    const docSnap = await getDoc(doc(db, collectionName, docId))
    if (docSnap.exists()) {
      return { success: true, data: { id: docSnap.id, ...docSnap.data() } }
    } else {
      return { success: false, error: "Document not found" }
    }
  } catch (error) {
    console.error(`Error getting document from ${collectionName}:`, error)
    return { success: false, error: `Failed to get ${collectionName}` }
  }
}

export const getDocuments = async (collectionName: string, conditions?: any[]) => {
  try {
    let q = collection(db, collectionName)

    if (conditions && conditions.length > 0) {
      q = query(q, ...conditions) as any
    }

    const querySnapshot = await getDocs(q)
    const documents = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))

    return { success: true, data: documents }
  } catch (error) {
    console.error(`Error getting documents from ${collectionName}:`, error)
    return { success: false, error: `Failed to get ${collectionName}`, data: [] }
  }
}

// Real-time listeners
export const subscribeToCollection = (collectionName: string, callback: (data: any[]) => void, conditions?: any[]) => {
  try {
    let q = collection(db, collectionName)

    if (conditions && conditions.length > 0) {
      q = query(q, ...conditions) as any
    }

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const documents = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      callback(documents)
    })

    return unsubscribe
  } catch (error) {
    console.error(`Error subscribing to ${collectionName}:`, error)
    return () => {}
  }
}

export const subscribeToDocument = (collectionName: string, docId: string, callback: (data: any) => void) => {
  try {
    const unsubscribe = onSnapshot(doc(db, collectionName, docId), (doc) => {
      if (doc.exists()) {
        callback({ id: doc.id, ...doc.data() })
      } else {
        callback(null)
      }
    })

    return unsubscribe
  } catch (error) {
    console.error(`Error subscribing to document in ${collectionName}:`, error)
    return () => {}
  }
}

// Utility functions
export const formatTimestamp = (timestamp: Timestamp | any): string => {
  if (!timestamp) return ""
  if (timestamp.toDate) {
    return timestamp.toDate().toLocaleDateString()
  }
  return new Date(timestamp).toLocaleDateString()
}

export const formatDateTime = (timestamp: Timestamp | any): string => {
  if (!timestamp) return ""
  if (timestamp.toDate) {
    return timestamp.toDate().toLocaleString()
  }
  return new Date(timestamp).toLocaleString()
}
