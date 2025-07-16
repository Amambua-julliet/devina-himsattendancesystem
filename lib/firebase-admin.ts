import { where, orderBy, Timestamp } from "firebase/firestore"
import { createDocument, getCollection, updateDocument, deleteDocument } from "./firebase-firestore"

export interface AdminResult {
  success: boolean
  data?: any
  error?: string
}

// User Management
export const getAllUsers = async (): Promise<AdminResult> => {
  try {
    const result = await getCollection("users", [orderBy("createdAt", "desc")])
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const approveUser = async (userId: string): Promise<AdminResult> => {
  try {
    const result = await updateDocument("users", userId, {
      isApproved: true,
      approvedAt: Timestamp.now(),
    })
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const rejectUser = async (userId: string, reason?: string): Promise<AdminResult> => {
  try {
    const result = await updateDocument("users", userId, {
      isApproved: false,
      isActive: false,
      rejectionReason: reason,
      rejectedAt: Timestamp.now(),
    })
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const toggleUserStatus = async (userId: string, isActive: boolean): Promise<AdminResult> => {
  try {
    const result = await updateDocument("users", userId, {
      isActive,
      statusChangedAt: Timestamp.now(),
    })
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

/**
 * Convenience wrapper – mark a user INACTIVE
 */
export const deactivateUser = async (userId: string): Promise<AdminResult> => {
  return toggleUserStatus(userId, false)
}

/**
 * Convenience wrapper – mark a user ACTIVE again
 */
export const reactivateUser = async (userId: string): Promise<AdminResult> => {
  return toggleUserStatus(userId, true)
}

// School Management
export const createSchool = async (schoolData: {
  name: string
  address: string
  phone?: string
  email?: string
  website?: string
}): Promise<AdminResult> => {
  try {
    const result = await createDocument("schools", schoolData)
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const getAllSchools = async (): Promise<AdminResult> => {
  try {
    const result = await getCollection("schools", [orderBy("name")])
    return { success: true, schools: result.data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const updateSchool = async (schoolId: string, schoolData: any): Promise<AdminResult> => {
  try {
    const result = await updateDocument("schools", schoolId, schoolData)
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const deleteSchool = async (schoolId: string): Promise<AdminResult> => {
  try {
    const result = await deleteDocument("schools", schoolId)
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

// Department Management
export const createDepartment = async (departmentData: {
  name: string
  schoolId: string
  description?: string
  headOfDepartment?: string
}): Promise<AdminResult> => {
  try {
    const result = await createDocument("departments", departmentData)
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const getDepartmentsBySchool = async (schoolId: string): Promise<AdminResult> => {
  try {
    const result = await getCollection("departments", [where("schoolId", "==", schoolId), orderBy("name")])
    return { success: true, departments: result.data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const getAllDepartments = async (): Promise<AdminResult> => {
  try {
    const result = await getCollection("departments", [orderBy("name")])
    return { success: true, departments: result.data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const updateDepartment = async (departmentId: string, departmentData: any): Promise<AdminResult> => {
  try {
    const result = await updateDocument("departments", departmentId, departmentData)
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export const deleteDepartment = async (departmentId: string): Promise<AdminResult> => {
  try {
    const result = await deleteDocument("departments", departmentId)
    return result
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

// Dashboard Statistics
export const getDashboardStats = async (): Promise<AdminResult> => {
  try {
    const [schoolsResult, usersResult, departmentsResult] = await Promise.all([
      getCollection("schools"),
      getCollection("users"),
      getCollection("departments"),
    ])

    if (!schoolsResult.success || !usersResult.success || !departmentsResult.success) {
      return { success: false, error: "Failed to fetch dashboard statistics" }
    }

    const users = usersResult.data || []
    const schools = schoolsResult.data || []
    const departments = departmentsResult.data || []

    const stats = {
      totalSchools: schools.length,
      totalDepartments: departments.length,
      totalUsers: users.length,
      pendingApprovals: users.filter((user: any) => !user.isApproved).length,
      activeUsers: users.filter((user: any) => user.isActive).length,
      usersByRole: {
        admin: users.filter((user: any) => user.role === "admin").length,
        teacher: users.filter((user: any) => user.role === "teacher").length,
        monitor: users.filter((user: any) => user.role === "monitor").length,
        delegate: users.filter((user: any) => user.role === "delegate").length,
      },
      recentUsers: users.sort((a: any, b: any) => b.createdAt?.seconds - a.createdAt?.seconds).slice(0, 5),
    }

    return { success: true, data: stats }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
