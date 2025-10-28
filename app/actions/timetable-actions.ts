"use server"

import { adminDb } from "@/lib/firebase-admin"
import { db } from "@/lib/firebase-config"
import { collection, query, where, getDocs, orderBy } from "firebase/firestore"
import { Timetable, TimetableEntry, Course, UserProfile } from "@/types/user"
import { revalidatePath } from "next/cache"

export async function createTimetable(data: {
  name: string
  type: "teacher" | "department" | "school" | "level"
  targetId: string
  entries: Omit<TimetableEntry, "id" | "createdAt" | "updatedAt">[]
}) {
  try {
    const timetableRef = adminDb.collection("timetables").doc()
    
    const entriesWithIds = data.entries.map(entry => ({
      ...entry,
      id: adminDb.collection("timetableEntries").doc().id,
      createdAt: new Date(),
      updatedAt: new Date()
    }))

    const timetable: Timetable = {
      id: timetableRef.id,
      name: data.name,
      type: data.type,
      targetId: data.targetId,
      entries: entriesWithIds,
      createdAt: new Date(),
      updatedAt: new Date()
    }

    await timetableRef.set(timetable)
    
    revalidatePath("/dashboard")
    return { success: true, message: "Timetable created successfully", timetable }
  } catch (error: any) {
    console.error("Error creating timetable:", error)
    return { success: false, message: error.message || "Failed to create timetable" }
  }
}

export async function updateTimetable(
  timetableId: string,
  data: {
    name?: string
    entries?: Omit<TimetableEntry, "id" | "createdAt" | "updatedAt">[]
  }
) {
  try {
    const timetableRef = adminDb.collection("timetables").doc(timetableId)
    const timetableDoc = await timetableRef.get()
    
    if (!timetableDoc.exists) {
      return { success: false, message: "Timetable not found" }
    }

    const updateData: any = {
      updatedAt: new Date()
    }

    if (data.name) {
      updateData.name = data.name
    }

    if (data.entries) {
      const entriesWithIds = data.entries.map(entry => ({
        ...entry,
        id: adminDb.collection("timetableEntries").doc().id,
        createdAt: new Date(),
        updatedAt: new Date()
      }))
      updateData.entries = entriesWithIds
    }

    await timetableRef.update(updateData)
    
    revalidatePath("/dashboard")
    return { success: true, message: "Timetable updated successfully" }
  } catch (error: any) {
    console.error("Error updating timetable:", error)
    return { success: false, message: error.message || "Failed to update timetable" }
  }
}

export async function deleteTimetable(timetableId: string) {
  try {
    await adminDb.collection("timetables").doc(timetableId).delete()
    
    revalidatePath("/dashboard")
    return { success: true, message: "Timetable deleted successfully" }
  } catch (error: any) {
    console.error("Error deleting timetable:", error)
    return { success: false, message: error.message || "Failed to delete timetable" }
  }
}

export async function getTimetables(filters?: {
  type?: "teacher" | "department" | "school" | "level"
  targetId?: string
}) {
  try {
    // Use client-side Firebase for server actions to avoid admin SDK issues
    let q = query(collection(db, "timetables"), orderBy("createdAt", "desc"))

    if (filters?.type) {
      q = query(q, where("type", "==", filters.type))
    }

    if (filters?.targetId) {
      q = query(q, where("targetId", "==", filters.targetId))
    }

    const snapshot = await getDocs(q)
    const timetables = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    })) as Timetable[]

    return { success: true, timetables }
  } catch (error: any) {
    console.error("Error fetching timetables:", error)
    return { success: false, message: error.message || "Failed to fetch timetables", timetables: [] }
  }
}

export async function getTimetableById(timetableId: string) {
  try {
    const doc = await adminDb.collection("timetables").doc(timetableId).get()
    
    if (!doc.exists) {
      return { success: false, message: "Timetable not found", timetable: null }
    }

    const timetable = { id: doc.id, ...doc.data() } as Timetable
    return { success: true, timetable }
  } catch (error: any) {
    console.error("Error fetching timetable:", error)
    return { success: false, message: error.message || "Failed to fetch timetable", timetable: null }
  }
}

export async function getAvailableTeachers() {
  try {
    // Use client-side Firebase for server actions to avoid admin SDK issues
    const q = query(collection(db, "users"), where("role", "==", "teacher"))
    const snapshot = await getDocs(q)

    const teachers = snapshot.docs.map(doc => ({
      uid: doc.id,
      ...doc.data()
    } as UserProfile))

    return { success: true, teachers }
  } catch (error: any) {
    console.error("Error fetching teachers:", error)
    return { success: false, message: error.message || "Failed to fetch teachers", teachers: [] }
  }
}

export async function getAvailableCourses() {
  try {
    // Use client-side Firebase for server actions to avoid admin SDK issues
    const q = query(collection(db, "courses"))
    const snapshot = await getDocs(q)

    const courses = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as unknown as Course))

    return { success: true, courses }
  } catch (error: any) {
    console.error("Error fetching courses:", error)
    return { success: false, message: error.message || "Failed to fetch courses", courses: [] }
  }
}

export async function getSchools() {
  try {
    // Use client-side Firebase for server actions to avoid admin SDK issues
    const snapshot = await getDocs(collection(db, "schools"))

    const schools = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as any))

    return { success: true, schools }
  } catch (error: any) {
    console.error("Error fetching schools:", error)
    return { success: false, message: error.message || "Failed to fetch schools", schools: [] }
  }
}

export async function getDepartments(schoolId?: string) {
  try {
    // Use client-side Firebase for server actions to avoid admin SDK issues
    let q: any = collection(db, "departments")

    if (schoolId) {
      q = query(q, where("schoolId", "==", schoolId))
    }

    const snapshot = await getDocs(q)

    const departments = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    } as any))

    return { success: true, departments }
  } catch (error: any) {
    console.error("Error fetching departments:", error)
    return { success: false, message: error.message || "Failed to fetch departments", departments: [] }
  }
}

export async function getLevels(schoolId?: string) {
  try {
    // Use client-side Firebase for server actions to avoid admin SDK issues
    let q: any = collection(db, "levels")

    if (schoolId) {
      q = query(q, where("schoolId", "==", schoolId))
    }

    const snapshot = await getDocs(q)

    const levels = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    } as any))

    return { success: true, levels }
  } catch (error: any) {
    console.error("Error fetching levels:", error)
    return { success: false, message: error.message || "Failed to fetch levels", levels: [] }
  }
}

export async function sendTimetable(timetableId: string) {
  try {
    const timetableRef = adminDb.collection("timetables").doc(timetableId)
    const timetableDoc = await timetableRef.get()

    if (!timetableDoc.exists) {
      return { success: false, message: "Timetable not found" }
    }

    const timetable = { id: timetableDoc.id, ...timetableDoc.data() } as Timetable

    if (timetable.type !== "teacher") {
      return { success: false, message: "Only teacher timetables can be sent" }
    }

    await timetableRef.update({
      sentAt: new Date(),
      updatedAt: new Date()
    })

    revalidatePath("/dashboard")
    return { success: true, message: "Timetable sent to teacher successfully" }
  } catch (error: any) {
    console.error("Error sending timetable:", error)
    return { success: false, message: error.message || "Failed to send timetable" }
  }
}

export async function getTeacherTimetables(teacherId: string) {
  try {
    // Use client-side Firebase for server actions to avoid admin SDK issues
    const q = query(
      collection(db, "timetables"),
      where("type", "==", "teacher"),
      where("targetId", "==", teacherId),
      orderBy("updatedAt", "desc")
    )
    const snapshot = await getDocs(q)

    const timetables = snapshot.docs.map((doc: any) => ({
      id: doc.id,
      ...doc.data()
    } as Timetable))

    return { success: true, timetables }
  } catch (error: any) {
    console.error("Error fetching teacher timetables:", error)
    return { success: false, message: error.message || "Failed to fetch teacher timetables", timetables: [] }
  }
}
