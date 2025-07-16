import * as admin from "firebase-admin"

// Check if Firebase Admin app is already initialized
if (!admin.apps.length) {
  try {
    // Initialize Firebase Admin SDK
    const serviceAccount = JSON.parse(process.env.NEXT_PUBLIC_FIREBASE_SERVICE_ACCOUNT_KEY as string)
    const firebaseConfig = {
      credential: admin.credential.cert(serviceAccount),
      databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    }
    admin.initializeApp(firebaseConfig)
  } catch (error: any) {
    console.error("Firebase Admin initialization error", error.stack)
  }
}

const adminAuth = admin.auth()
const adminFirestore = admin.firestore()

// Define AdminResult interface
interface AdminResult<T> {
  success: boolean
  data?: T | null
  error?: string | null
  users?: any[] | null
  stats?: any | null
}

// Function to get all users
export const getAllUsers = async (): Promise<AdminResult<any>> => {
  try {
    const listUsersResult = await adminAuth.listUsers()
    const users = listUsersResult.users.map((userRecord) => ({
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName,
      photoURL: userRecord.photoURL,
      phoneNumber: userRecord.phoneNumber,
      disabled: userRecord.disabled,
      emailVerified: userRecord.emailVerified,
      metadata: userRecord.metadata,
    }))
    return { success: true, users }
  } catch (error: any) {
    console.error("Error getting all users:", error)
    return { success: false, error: error.message, users: null }
  }
}

// Function to get pending approvals
export const getPendingApprovals = async (): Promise<AdminResult<any>> => {
  try {
    const usersRef = adminFirestore.collection("users")
    const snapshot = await usersRef.where("isApproved", "==", false).get()
    const users = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
    return { success: true, users }
  } catch (error: any) {
    console.error("Error getting pending approvals:", error)
    return { success: false, error: error.message, users: null }
  }
}

// Function to approve a user
export const approveUser = async (userId: string): Promise<AdminResult<null>> => {
  try {
    await adminFirestore.collection("users").doc(userId).update({ isApproved: true })
    return { success: true, error: null }
  } catch (error: any) {
    console.error("Error approving user:", error)
    return { success: false, error: error.message }
  }
}

// Function to reject a user
export const rejectUser = async (userId: string): Promise<AdminResult<null>> => {
  try {
    await adminFirestore.collection("users").doc(userId).update({ isActive: false })
    return { success: true, error: null }
  } catch (error: any) {
    console.error("Error rejecting user:", error)
    return { success: false, error: error.message }
  }
}

// Function to deactivate a user
export const deactivateUser = async (userId: string): Promise<AdminResult<null>> => {
  try {
    await adminFirestore.collection("users").doc(userId).update({ isActive: false })
    return { success: true, error: null }
  } catch (error: any) {
    console.error("Error deactivating user:", error)
    return { success: false, error: error.message }
  }
}

// Function to reactivate a user
export const reactivateUser = async (userId: string): Promise<AdminResult<null>> => {
  try {
    await adminFirestore.collection("users").doc(userId).update({ isActive: true })
    return { success: true, error: null }
  } catch (error: any) {
    console.error("Error reactivating user:", error)
    return { success: false, error: error.message }
  }
}

// Function to change a user's role
export const changeUserRole = async (userId: string, newRole: string): Promise<AdminResult<null>> => {
  try {
    await adminFirestore.collection("users").doc(userId).update({ role: newRole })
    return { success: true, error: null }
  } catch (error: any) {
    console.error("Error changing user role:", error)
    return { success: false, error: error.message }
  }
}

// Function to get dashboard statistics
export const getDashboardStats = async (): Promise<AdminResult<any>> => {
  try {
    const usersSnapshot = await adminFirestore.collection("users").get()
    const totalUsers = usersSnapshot.size

    const pendingApprovalsSnapshot = await adminFirestore.collection("users").where("isApproved", "==", false).get()
    const pendingApprovals = pendingApprovalsSnapshot.size

    const schoolsSnapshot = await adminFirestore.collection("schools").get()
    const totalSchools = schoolsSnapshot.size

    const departmentsSnapshot = await adminFirestore.collection("departments").get()
    const totalDepartments = departmentsSnapshot.size

    const coursesSnapshot = await adminFirestore.collection("courses").get()
    const totalCourses = coursesSnapshot.size

    const teachersSnapshot = await adminFirestore.collection("users").where("role", "==", "teacher").get()
    const totalTeachers = teachersSnapshot.size

    const studentsSnapshot = await adminFirestore.collection("users").where("role", "==", "student").get()
    const totalStudents = studentsSnapshot.size

    // Today's attendance
    const today = new Date()
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)

    const attendanceSnapshot = await adminFirestore
      .collection("attendance")
      .where("timestamp", ">=", startOfDay)
      .where("timestamp", "<", endOfDay)
      .get()

    const totalAttendance = attendanceSnapshot.size
    let presentCount = 0
    let absentCount = 0

    attendanceSnapshot.forEach((doc) => {
      const attendanceData = doc.data()
      if (attendanceData.status === "present") {
        presentCount++
      } else if (attendanceData.status === "absent") {
        absentCount++
      }
    })

    const attendanceRate = totalAttendance > 0 ? ((presentCount / totalAttendance) * 100).toFixed(2) : "0.00"

    const stats = {
      totalUsers,
      pendingApprovals,
      totalSchools,
      totalDepartments,
      totalCourses,
      totalTeachers,
      totalStudents,
      todayAttendance: {
        present: presentCount,
        absent: absentCount,
        total: totalAttendance,
        rate: attendanceRate,
      },
    }

    return { success: true, stats }
  } catch (error: any) {
    console.error("Error getting dashboard statistics:", error)
    return { success: false, error: error.message, stats: null }
  }
}
