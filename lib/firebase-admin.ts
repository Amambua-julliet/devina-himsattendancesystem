import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from "firebase/firestore"
import { db } from "./firebase-config"

// User Management
export const getAllUsers = async () => {
  try {
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"))
    const querySnapshot = await getDocs(q)
    const users = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, users }
  } catch (error) {
    console.error("Error getting users:", error)
    return { success: false, error: "Failed to fetch users", users: [] }
  }
}

export const getPendingApprovals = async () => {
  try {
    const q = query(
      collection(db, "users"),
      where("isApproved", "==", false),
      where("isActive", "==", true),
      orderBy("createdAt", "desc"),
    )
    const querySnapshot = await getDocs(q)
    const users = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, users }
  } catch (error) {
    console.error("Error getting pending approvals:", error)
    return { success: false, error: "Failed to fetch pending approvals", users: [] }
  }
}

export const approveUser = async (userId: string) => {
  try {
    await updateDoc(doc(db, "users", userId), {
      isApproved: true,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error("Error approving user:", error)
    return { success: false, error: "Failed to approve user" }
  }
}

export const deactivateUser = async (userId: string) => {
  try {
    await updateDoc(doc(db, "users", userId), {
      isActive: false,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error("Error deactivating user:", error)
    return { success: false, error: "Failed to deactivate user" }
  }
}

export const reactivateUser = async (userId: string) => {
  try {
    await updateDoc(doc(db, "users", userId), {
      isActive: true,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error("Error reactivating user:", error)
    return { success: false, error: "Failed to reactivate user" }
  }
}

// School Management
export const createSchool = async (schoolData: {
  name: string
  code: string
  address?: string
  phone?: string
  email?: string
  website?: string
}) => {
  try {
    const docRef = await addDoc(collection(db, "schools"), {
      ...schoolData,
      departments: [],
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return { success: true, id: docRef.id }
  } catch (error) {
    console.error("Error creating school:", error)
    return { success: false, error: "Failed to create school" }
  }
}

export const getAllSchools = async () => {
  try {
    const q = query(collection(db, "schools"), orderBy("name"))
    const querySnapshot = await getDocs(q)
    const schools = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, schools }
  } catch (error) {
    console.error("Error getting schools:", error)
    return { success: false, error: "Failed to fetch schools", schools: [] }
  }
}

export const updateSchool = async (schoolId: string, updates: any) => {
  try {
    await updateDoc(doc(db, "schools", schoolId), {
      ...updates,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error("Error updating school:", error)
    return { success: false, error: "Failed to update school" }
  }
}

export const deleteSchool = async (schoolId: string) => {
  try {
    // Instead of actually deleting, mark as inactive
    await updateDoc(doc(db, "schools", schoolId), {
      isActive: false,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error("Error deleting school:", error)
    return { success: false, error: "Failed to delete school" }
  }
}

// Department Management
export const createDepartment = async (departmentData: {
  name: string
  code: string
  schoolId: string
  head?: string
}) => {
  try {
    const docRef = await addDoc(collection(db, "departments"), {
      ...departmentData,
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    // Update the school document to include this department
    const schoolDoc = await getDoc(doc(db, "schools", departmentData.schoolId))
    if (schoolDoc.exists()) {
      const schoolData = schoolDoc.data()
      const departments = schoolData.departments || []
      departments.push(docRef.id)

      await updateDoc(doc(db, "schools", departmentData.schoolId), {
        departments,
        updatedAt: serverTimestamp(),
      })
    }

    return { success: true, id: docRef.id }
  } catch (error) {
    console.error("Error creating department:", error)
    return { success: false, error: "Failed to create department" }
  }
}

export const getDepartmentsBySchool = async (schoolId: string) => {
  try {
    const q = query(
      collection(db, "departments"),
      where("schoolId", "==", schoolId),
      where("isActive", "==", true),
      orderBy("name"),
    )
    const querySnapshot = await getDocs(q)
    const departments = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, departments }
  } catch (error) {
    console.error("Error getting departments:", error)
    return { success: false, error: "Failed to fetch departments", departments: [] }
  }
}

export const getAllDepartments = async () => {
  try {
    const q = query(collection(db, "departments"), where("isActive", "==", true), orderBy("name"))
    const querySnapshot = await getDocs(q)
    const departments = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, departments }
  } catch (error) {
    console.error("Error getting departments:", error)
    return { success: false, error: "Failed to fetch departments", departments: [] }
  }
}

export const updateDepartment = async (departmentId: string, updates: any) => {
  try {
    await updateDoc(doc(db, "departments", departmentId), {
      ...updates,
      updatedAt: serverTimestamp(),
    })
    return { success: true }
  } catch (error) {
    console.error("Error updating department:", error)
    return { success: false, error: "Failed to update department" }
  }
}

export const deleteDepartment = async (departmentId: string, schoolId: string) => {
  try {
    // Mark department as inactive
    await updateDoc(doc(db, "departments", departmentId), {
      isActive: false,
      updatedAt: serverTimestamp(),
    })

    // Remove from school's departments array
    const schoolDoc = await getDoc(doc(db, "schools", schoolId))
    if (schoolDoc.exists()) {
      const schoolData = schoolDoc.data()
      const departments = schoolData.departments || []
      const updatedDepartments = departments.filter((id) => id !== departmentId)

      await updateDoc(doc(db, "schools", schoolId), {
        departments: updatedDepartments,
        updatedAt: serverTimestamp(),
      })
    }

    return { success: true }
  } catch (error) {
    console.error("Error deleting department:", error)
    return { success: false, error: "Failed to delete department" }
  }
}

// Semester Management
export const createSemester = async (semesterData: {
  name: string
  startDate: string
  endDate: string
  isActive: boolean
}) => {
  try {
    // If this semester is active, deactivate all other semesters
    if (semesterData.isActive) {
      const activeSemesters = query(collection(db, "semesters"), where("isActive", "==", true))
      const querySnapshot = await getDocs(activeSemesters)

      // Batch update to deactivate all active semesters
      const updatePromises = querySnapshot.docs.map((doc) =>
        updateDoc(doc.ref, { isActive: false, updatedAt: serverTimestamp() }),
      )

      await Promise.all(updatePromises)
    }

    const docRef = await addDoc(collection(db, "semesters"), {
      ...semesterData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    return { success: true, id: docRef.id }
  } catch (error) {
    console.error("Error creating semester:", error)
    return { success: false, error: "Failed to create semester" }
  }
}

export const getAllSemesters = async () => {
  try {
    const q = query(collection(db, "semesters"), orderBy("startDate", "desc"))
    const querySnapshot = await getDocs(q)
    const semesters = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, semesters }
  } catch (error) {
    console.error("Error getting semesters:", error)
    return { success: false, error: "Failed to fetch semesters", semesters: [] }
  }
}

export const getActiveSemester = async () => {
  try {
    const q = query(collection(db, "semesters"), where("isActive", "==", true), limit(1))
    const querySnapshot = await getDocs(q)

    if (querySnapshot.empty) {
      return { success: false, error: "No active semester found" }
    }

    const semester = {
      id: querySnapshot.docs[0].id,
      ...querySnapshot.docs[0].data(),
    }

    return { success: true, semester }
  } catch (error) {
    console.error("Error getting active semester:", error)
    return { success: false, error: "Failed to fetch active semester" }
  }
}

export const updateSemester = async (semesterId: string, updates: any) => {
  try {
    // If setting this semester to active, deactivate all others
    if (updates.isActive) {
      const activeSemesters = query(collection(db, "semesters"), where("isActive", "==", true))
      const querySnapshot = await getDocs(activeSemesters)

      const updatePromises = querySnapshot.docs
        .filter((doc) => doc.id !== semesterId) // Don't deactivate the current one
        .map((doc) => updateDoc(doc.ref, { isActive: false, updatedAt: serverTimestamp() }))

      await Promise.all(updatePromises)
    }

    await updateDoc(doc(db, "semesters", semesterId), {
      ...updates,
      updatedAt: serverTimestamp(),
    })

    return { success: true }
  } catch (error) {
    console.error("Error updating semester:", error)
    return { success: false, error: "Failed to update semester" }
  }
}

// Dashboard Statistics
export const getDashboardStats = async () => {
  try {
    // Get counts of various entities
    const schoolsQuery = query(collection(db, "schools"), where("isActive", "==", true))
    const schoolsSnapshot = await getDocs(schoolsQuery)

    const departmentsQuery = query(collection(db, "departments"), where("isActive", "==", true))
    const departmentsSnapshot = await getDocs(departmentsQuery)

    const teachersQuery = query(collection(db, "users"), where("role", "==", "teacher"))
    const teachersSnapshot = await getDocs(teachersQuery)

    const studentsQuery = query(collection(db, "users"), where("role", "==", "student"))
    const studentsSnapshot = await getDocs(studentsQuery)

    const coursesQuery = query(collection(db, "courses"), where("isActive", "==", true))
    const coursesSnapshot = await getDocs(coursesQuery)

    // Get recent attendance statistics
    const today = new Date().toISOString().split("T")[0]
    const attendanceQuery = query(collection(db, "attendance"), where("date", "==", today))
    const attendanceSnapshot = await getDocs(attendanceQuery)

    // Calculate attendance percentage
    const presentCount = attendanceSnapshot.docs.filter((doc) => doc.data().status === "present").length
    const totalCount = attendanceSnapshot.size
    const attendanceRate = totalCount > 0 ? (presentCount / totalCount) * 100 : 0

    return {
      success: true,
      stats: {
        schoolCount: schoolsSnapshot.size,
        departmentCount: departmentsSnapshot.size,
        teacherCount: teachersSnapshot.size,
        studentCount: studentsSnapshot.size,
        courseCount: coursesSnapshot.size,
        todayAttendance: {
          total: totalCount,
          present: presentCount,
          absent: totalCount - presentCount,
          rate: attendanceRate.toFixed(1),
        },
      },
    }
  } catch (error) {
    console.error("Error getting dashboard stats:", error)
    return { success: false, error: "Failed to fetch dashboard statistics" }
  }
}
