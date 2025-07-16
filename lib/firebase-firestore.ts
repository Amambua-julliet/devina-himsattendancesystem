import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp,
  Timestamp
} from "firebase/firestore"
import { db } from "./firebase-config"

// Attendance Management
export const markStudentAttendance = async (attendanceData: {
  studentId: string
  courseId: string
  teacherId: string
  status: "present" | "absent" | "late"
  date: string
  notes?: string
}) => {
  try {
    const docRef = await addDoc(collection(db, "attendance"), {
      ...attendanceData,
      timestamp: serverTimestamp(),
      createdAt: serverTimestamp()
    })
    return { success: true, id: docRef.id }
  } catch (error) {
    return { success: false, error: "Failed to mark attendance" }
  }
}

export const markTeacherAttendance = async (attendanceData: {
  teacherId: string
  courseId: string
  delegateId: string
  status: "present" | "absent" | "late"
  date: string
  notes?: string
}) => {
  try {
    const docRef = await addDoc(collection(db, "teacherAttendance"), {
      ...attendanceData,
      timestamp: serverTimestamp(),
      createdAt: serverTimestamp()
    })
    return { success: true, id: docRef.id }
  } catch (error) {
    return { success: false, error: "Failed to mark teacher attendance" }
  }
}

// Course Management
export const createCourse = async (courseData: {
  name: string
  code: string
  department: string
  school: string
  teacherId: string
  schedule: any[]
  students: string[]
}) => {
  try {
    const docRef = await addDoc(collection(db, "courses"), {
      ...courseData,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    return { success: true, id: docRef.id }
  } catch (error) {
    return { success: false, error: "Failed to create course" }
  }
}

export const getCoursesByTeacher = async (teacherId: string) => {
  try {
    const q = query(
      collection(db, "courses"),
      where("teacherId", "==", teacherId),
      where("isActive", "==", true)
    )
    const querySnapshot = await getDocs(q)
    const courses = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    return { success: true, courses }
  } catch (error) {
    return { success: false, error: "Failed to fetch courses" }
  }
}

// User Management
export const getUsersByRole = async (role: string) => {
  try {
    const q = query(
      collection(db, "users"),
      where("role", "==", role),
      where("isActive", "==", true)
    )
    const querySnapshot = await getDocs(q)
    const users = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    return { success: true, users }
  } catch (error) {
    return { success: false, error: "Failed to fetch users" }
  }
}

export const approveUser = async (userId: string) => {
  try {
    await updateDoc(doc(db, "users", userId), {
      isApproved: true,
      updatedAt: serverTimestamp()
    })
    return { success: true }
  } catch (error) {
    return { success: false, error: "Failed to approve user" }
  }
}

export const deactivateUser = async (userId: string) => {
  try {
    await updateDoc(doc(db, "users", userId), {
      isActive: false,
      updatedAt: serverTimestamp()
    })
    return { success: true }
  } catch (error) {
    return { success: false, error: "Failed to deactivate user" }
  }
}

// Attendance Reports
export const getAttendanceReport = async (filters: {
  courseId?: string
  studentId?: string
  teacherId?: string
  startDate?: string
  endDate?: string
}) => {
  try {
    let q = query(collection(db, "attendance"))
    
    if (filters.courseId) {
      q = query(q, where("courseId", "==", filters.courseId))
    }
    if (filters.studentId) {
      q = query(q, where("studentId", "==", filters.studentId))
    }
    if (filters.teacherId) {
      q = query(q, where("teacherId", "==", filters.teacherId))
    }
    
    q = query(q, orderBy("date", "desc"))
    
    const querySnapshot = await getDocs(q)
    const attendance = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    
    return { success: true, attendance }
  } catch (error) {
    return { success: false, error: "Failed to fetch attendance report" }
  }
}

// School and Department Management
export const createSchool = async (schoolData: {
  name: string
  code: string
  address: string
  departments: string[]
}) => {
  try {
    const docRef = await addDoc(collection(db, "schools"), {
      ...schoolData,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })
    return { success: true, id: docRef.id }
  } catch (error) {
    return { success: false, error: "Failed to create school" }
  }
}

export const getSchools = async () => {
  try {
    const q = query(
      collection(db, "schools"),
      where("isActive", "==", true),
      orderBy("name")
    )
    const querySnapshot = await getDocs(q)
    const schools = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))
    return { success: true, schools }
  } catch (error) {
    return { success: false, error: "Failed to fetch schools" }
  }
}
