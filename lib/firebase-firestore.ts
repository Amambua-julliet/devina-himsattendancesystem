// lib/firebase-firestore.ts
import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  type QueryFieldFilterConstraint,
  type DocumentData,
} from "firebase/firestore"
import { db } from "./firebase-config"
import type { School, Department, Course, Class, AttendanceRecord, UserProfile } from "@/types/user"

// Helper to recursively convert Firebase Timestamps to JavaScript Dates
function convertTimestamps(data: any): any {
  if (data === null || typeof data !== "object") {
    return data
  }

  if (data.toDate && typeof data.toDate === "function") {
    return data.toDate()
  }

  if (Array.isArray(data)) {
    return data.map((item) => convertTimestamps(item))
  }

  const newData: { [key: string]: any } = {}
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      newData[key] = convertTimestamps(data[key])
    }
  }
  return newData
}

// Generic function to get all documents from a collection
export async function getAllDocuments<T>(
  collectionName: string,
): Promise<{ success: boolean; data?: T[]; error?: string }> {
  try {
    const q = query(collection(db, collectionName))
    const querySnapshot = await getDocs(q)
    const data = querySnapshot.docs.map((doc) => ({ id: doc.id, ...convertTimestamps(doc.data()) }) as T)
    return { success: true, data }
  } catch (error: any) {
    console.error(`Error getting all documents from ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

// Generic function to get a document by ID
export async function getDocumentById<T>(
  collectionName: string,
  id: string,
): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const docRef = doc(db, collectionName, id)
    const docSnap = await getDoc(docRef)
    if (docSnap.exists()) {
      return { success: true, data: { id: docSnap.id, ...convertTimestamps(docSnap.data()) } as T }
    } else {
      return { success: false, error: "Document not found." }
    }
  } catch (error: any) {
    console.error(`Error getting document ${id} from ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

// Generic function to add a document
export async function addDocument<T extends DocumentData>(
  collectionName: string,
  data: Omit<T, "id" | "createdAt" | "updatedAt">,
): Promise<{ success: boolean; id?: string; error?: string }> {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { success: true, id: docRef.id }
  } catch (error: any) {
    console.error(`Error adding document to ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

// Generic function to update a document
export async function updateDocument<T extends DocumentData>(
  collectionName: string,
  id: string,
  data: Partial<Omit<T, "id" | "createdAt">>,
): Promise<{ success: boolean; error?: string }> {
  try {
    const docRef = doc(db, collectionName, id)
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error: any) {
    console.error(`Error updating document ${id} in ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

// Generic function to delete a document
export async function deleteDocument(
  collectionName: string,
  id: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const docRef = doc(db, collectionName, id)
    await deleteDoc(docRef)
    return { success: true }
  } catch (error: any) {
    console.error(`Error deleting document ${id} from ${collectionName}:`, error)
    return { success: false, error: error.message }
  }
}

// Specific functions for Schools
export async function getAllSchools(): Promise<{ success: boolean; data?: School[]; error?: string }> {
  return getAllDocuments<School>("schools")
}

export async function addSchool(
  name: string,
  address: string,
): Promise<{ success: boolean; id?: string; error?: string }> {
  return addDocument<School>("schools", { name, address })
}

export async function updateSchool(
  id: string,
  data: Partial<Omit<School, "id" | "createdAt">>,
): Promise<{ success: boolean; error?: string }> {
  return updateDocument<School>("schools", id, data)
}

export async function deleteSchool(id: string): Promise<{ success: boolean; error?: string }> {
  return deleteDocument("schools", id)
}

// Specific functions for Departments
export async function getAllDepartments(): Promise<{ success: boolean; data?: Department[]; error?: string }> {
  return getAllDocuments<Department>("departments")
}

export async function addDepartment(
  name: string,
  schoolName: string,
): Promise<{ success: boolean; id?: string; error?: string }> {
  return addDocument<Department>("departments", { name, schoolName })
}

export async function updateDepartment(
  id: string,
  data: Partial<Omit<Department, "id" | "createdAt">>,
): Promise<{ success: boolean; error?: string }> {
  return updateDocument<Department>("departments", id, data)
}

export async function deleteDepartment(id: string): Promise<{ success: boolean; error?: string }> {
  return deleteDocument("departments", id)
}

// Specific functions for Courses
export async function getAllCourses(): Promise<{ success: boolean; data?: Course[]; error?: string }> {
  return getAllDocuments<Course>("courses")
}

export async function addCourse(
  name: string,
  code: string,
  departmentName: string,
  schoolName: string,
  teacherId?: string,
): Promise<{ success: boolean; id?: string; error?: string }> {
  return addDocument<Course>("courses", { name, code, departmentName, schoolName, teacherId })
}

export async function updateCourse(
  id: string,
  data: Partial<Omit<Course, "id" | "createdAt">>,
): Promise<{ success: boolean; error?: string }> {
  return updateDocument<Course>("courses", id, data)
}

export async function deleteCourse(id: string): Promise<{ success: boolean; error?: string }> {
  return deleteDocument("courses", id)
}

// Specific functions for Users (Profiles)
export async function getAllUserProfiles(): Promise<{ success: boolean; data?: UserProfile[]; error?: string }> {
  return getAllDocuments<UserProfile>("users")
}

export async function updateUserProfile(
  uid: string,
  data: Partial<Omit<UserProfile, "uid" | "createdAt">>,
): Promise<{ success: boolean; error?: string }> {
  return updateDocument<UserProfile>("users", uid, data)
}

export async function deleteUserProfile(uid: string): Promise<{ success: boolean; error?: string }> {
  return deleteDocument("users", uid)
}

// Specific functions for Classes
export async function getAllClasses(): Promise<{ success: boolean; data?: Class[]; error?: string }> {
  return getAllDocuments<Class>("classes")
}

export async function addClass(
  data: Omit<Class, "id" | "createdAt" | "updatedAt">,
): Promise<{ success: boolean; id?: string; error?: string }> {
  return addDocument<Class>("classes", data)
}

export async function updateClass(
  id: string,
  data: Partial<Omit<Class, "id" | "createdAt">>,
): Promise<{ success: boolean; error?: string }> {
  return updateDocument<Class>("classes", id, data)
}

export async function deleteClass(id: string): Promise<{ success: boolean; error?: string }> {
  return deleteDocument("classes", id)
}

// Specific functions for Attendance Records
export async function getAllAttendanceRecords(): Promise<{
  success: boolean
  data?: AttendanceRecord[]
  error?: string
}> {
  return getAllDocuments<AttendanceRecord>("attendanceRecords")
}

export async function addAttendanceRecord(
  data: Omit<AttendanceRecord, "id" | "createdAt" | "updatedAt">,
): Promise<{ success: boolean; id?: string; error?: string }> {
  return addDocument<AttendanceRecord>("attendanceRecords", data)
}

export async function updateAttendanceRecord(
  id: string,
  data: Partial<Omit<AttendanceRecord, "id" | "createdAt">>,
): Promise<{ success: boolean; error?: string }> {
  return updateDocument<AttendanceRecord>("attendanceRecords", id, data)
}

export async function deleteAttendanceRecord(id: string): Promise<{ success: boolean; error?: string }> {
  return deleteDocument("attendanceRecords", id)
}

export async function getAttendanceRecordsByClassAndDate(
  classId: string,
  date: Date,
): Promise<{ success: boolean; data?: AttendanceRecord[]; error?: string }> {
  try {
    const startOfDay = new Date(date.setHours(0, 0, 0, 0))
    const endOfDay = new Date(date.setHours(23, 59, 59, 999))

    const q = query(
      collection(db, "attendanceRecords"),
      where("classId", "==", classId),
      where("date", ">=", startOfDay),
      where("date", "<=", endOfDay),
    )
    const querySnapshot = await getDocs(q)
    const data = querySnapshot.docs.map((doc) => ({ id: doc.id, ...convertTimestamps(doc.data()) }) as AttendanceRecord)
    return { success: true, data }
  } catch (error: any) {
    console.error("Error getting attendance records by class and date:", error)
    return { success: false, error: error.message }
  }
}

export async function getFilteredUsers(
  filters: QueryFieldFilterConstraint[],
): Promise<{ success: boolean; data?: UserProfile[]; error?: string }> {
  try {
    const usersRef = collection(db, "users")
    const q = query(usersRef, ...filters)
    const querySnapshot = await getDocs(q)
    const data = querySnapshot.docs.map((doc) => ({ id: doc.id, ...convertTimestamps(doc.data()) }) as UserProfile)
    return { success: true, data }
  } catch (error: any) {
    console.error("Error getting filtered users:", error)
    return { success: false, error: error.message }
  }
}
