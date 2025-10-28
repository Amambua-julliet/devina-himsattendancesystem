import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
  serverTimestamp,
  setDoc,
} from "firebase/firestore"
import { db } from "./firebase-config"
import type { UserProfile, School, Department, Level, Course, AttendanceRecord, Semester } from "@/types/user"

// Utility to convert Firestore Timestamp to JavaScript Date
export function formatTimestampToDate(timestamp: any): Date {
  if (!timestamp) {
    return new Date()
  }
  
  // Handle serverTimestamp() which returns a special object before being written
  if (timestamp && typeof timestamp === 'object' && timestamp.toDate) {
    return timestamp.toDate()
  }
  
  // Handle Timestamp objects
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate()
  }
  
  // Handle Date objects
  if (timestamp instanceof Date) {
    return timestamp
  }
  
  // Handle timestamp strings or numbers
  if (typeof timestamp === 'string' || typeof timestamp === 'number') {
    return new Date(timestamp)
  }
  
  // Fallback
  return new Date()
}

// --- User Profile Management ---
export async function createUserProfile(
  uid: string,
  data: Omit<UserProfile, "uid" | "createdAt" | "updatedAt">,
): Promise<UserProfile> {
  const userRef = doc(db, "users", uid)
  const now = new Date()
  const newProfile = {
    uid,
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }
  await setDoc(userRef, newProfile)
  
  // Return with current time as fallback for timestamps
  return {
    ...newProfile,
    uid,
    ...data,
    createdAt: now,
    updatedAt: now,
  } as UserProfile
}

export async function getUserProfileById(uid: string): Promise<UserProfile | null> {
  const docRef = doc(db, "users", uid)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    const data = docSnap.data() as Omit<UserProfile, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as UserProfile
  }
  return null
}

export async function updateUserProfile(
  uid: string,
  data: Partial<Omit<UserProfile, "uid" | "createdAt">>,
): Promise<void> {
  const userRef = doc(db, "users", uid)
  await updateDoc(userRef, { ...data, updatedAt: serverTimestamp() })
}

export async function deleteUserProfile(uid: string): Promise<void> {
  const userRef = doc(db, "users", uid)
  await deleteDoc(userRef)
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const usersCol = collection(db, "users")
  const userSnapshot = await getDocs(usersCol)
  const userList = userSnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<UserProfile, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      id: doc.id,
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as UserProfile
  })
  return userList
}

// --- School Management ---
// Removed address parameter
export async function addSchool(name: string): Promise<School> {
  const schoolsCol = collection(db, "schools")
  const newSchool: Omit<School, "id"> = {
    name,
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  }
  const docRef = await addDoc(schoolsCol, newSchool)
  return {
    ...newSchool,
    createdAt: formatTimestampToDate(newSchool.createdAt as any),
    updatedAt: formatTimestampToDate(newSchool.updatedAt as any),
    id: docRef.id,
  } as School
}

export async function getSchoolById(id: string): Promise<School | null> {
  const docRef = doc(db, "schools", id)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    const data = docSnap.data() as Omit<School, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: docSnap.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as School
  }
  return null
}

// Updated data type to exclude address if it's not being updated
export async function updateSchool(
  id: string,
  data: Partial<Omit<School, "id" | "createdAt" | "address">>,
): Promise<void> {
  const schoolRef = doc(db, "schools", id)
  await updateDoc(schoolRef, { ...data, updatedAt: serverTimestamp() })
}

export async function deleteSchool(id: string): Promise<void> {
  const schoolRef = doc(db, "schools", id)
  await deleteDoc(schoolRef)
}

export async function getAllSchools(): Promise<School[]> {
  const schoolsCol = collection(db, "schools")
  const schoolSnapshot = await getDocs(schoolsCol)
  const schoolList = schoolSnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<School, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
      id: doc.id,
    } as School
  })
  return schoolList
}

// Helper function to get school name by ID (used in CourseManagement)
export async function getSchoolName(schoolId: string): Promise<string> {
  const school = await getSchoolById(schoolId)
  return school?.name || "Unknown School"
}

// --- Department Management ---
export async function addDepartment(name: string, schoolId: string): Promise<Department> {
  const departmentsCol = collection(db, "departments")
  const newDepartment: Omit<Department, "id"> = {
    name,
    schoolId,
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  }
  const docRef = await addDoc(departmentsCol, newDepartment)
  return {
    ...newDepartment,
    createdAt: formatTimestampToDate(newDepartment.createdAt as any),
    updatedAt: formatTimestampToDate(newDepartment.updatedAt as any),
    id: docRef.id,
  } as Department
}

export async function getDepartmentById(id: string): Promise<Department | null> {
  const docRef = doc(db, "departments", id)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    const data = docSnap.data() as Omit<Department, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: docSnap.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Department
  }
  return null
}

export async function updateDepartment(id: string, data: Partial<Omit<Department, "id" | "createdAt">>): Promise<void> {
  const departmentRef = doc(db, "departments", id)
  await updateDoc(departmentRef, { ...data, updatedAt: serverTimestamp() })
}

export async function deleteDepartment(id: string): Promise<void> {
  const departmentRef = doc(db, "departments", id)
  await deleteDoc(departmentRef)
}

export async function getDepartmentsBySchool(schoolId: string): Promise<Department[]> {
  const q = query(collection(db, "departments"), where("schoolId", "==", schoolId))
  const querySnapshot = await getDocs(q)
  const departmentList = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Department, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Department
  })
  return departmentList
}

export async function getAllDepartments(): Promise<Department[]> {
  const departmentsCol = collection(db, "departments")
  const departmentSnapshot = await getDocs(departmentsCol)
  const departmentList = departmentSnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Department, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
      id: doc.id,
    } as Department
  })
  return departmentList
}

// --- Level Management ---
export async function addLevel(name: string, schoolId: string): Promise<Level> {
  const levelsCol = collection(db, "levels")
  const newLevel: Omit<Level, "id"> = {
    name,
    schoolId,
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  }
  const docRef = await addDoc(levelsCol, newLevel)
  return {
    ...newLevel,
    createdAt: formatTimestampToDate(newLevel.createdAt as any),
    updatedAt: formatTimestampToDate(newLevel.updatedAt as any),
    id: docRef.id,
  } as Level
}

export async function getLevelById(id: string): Promise<Level | null> {
  const docRef = doc(db, "levels", id)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    const data = docSnap.data() as Omit<Level, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: docSnap.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Level
  }
  return null
}

export async function updateLevel(id: string, data: Partial<Omit<Level, "id" | "createdAt">>): Promise<void> {
  const levelRef = doc(db, "levels", id)
  await updateDoc(levelRef, { ...data, updatedAt: serverTimestamp() })
}

export async function deleteLevel(id: string): Promise<void> {
  const levelRef = doc(db, "levels", id)
  await deleteDoc(levelRef)
}

export async function getLevelsBySchool(schoolId: string): Promise<Level[]> {
  const q = query(collection(db, "levels"), where("schoolId", "==", schoolId))
  const querySnapshot = await getDocs(q)
  const levelList = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Level, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Level
  })
  return levelList
}

export async function getAllLevels(): Promise<Level[]> {
  const levelsCol = collection(db, "levels")
  const levelSnapshot = await getDocs(levelsCol)
  const levelList = levelSnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Level, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
      id: doc.id,
    } as Level
  })
  return levelList
}

// --- Course Management ---
export async function addCourse(
  name: string,
  schoolId: string,
  schoolName: string,
  departmentId: string,
  departmentName: string,
  levelId: string,
  levelName: string,
  teacherId: string,
  teacherName: string,
  students: string[] = [],
  semester: Semester,
): Promise<Course> {
  const coursesCol = collection(db, "courses")
  const newCourse: Omit<Course, "id"> = {
    name,
    schoolId,
    schoolName,
    departmentId,
    departmentName,
    levelId,
    levelName,
    teacherId,
    teacherName,
    students,
    semester,
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  }
  const docRef = await addDoc(coursesCol, newCourse)
  return {
    ...newCourse,
    createdAt: formatTimestampToDate(newCourse.createdAt as any),
    updatedAt: formatTimestampToDate(newCourse.updatedAt as any),
    id: docRef.id,
  } as Course
}

export async function getCourseById(id: string): Promise<Course | null> {
  const docRef = doc(db, "courses", id)
  const docSnap = await getDoc(docRef)
  if (docSnap.exists()) {
    const data = docSnap.data() as Omit<Course, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: docSnap.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Course
  }
  return null
}

export async function updateCourse(id: string, data: Partial<Omit<Course, "id" | "createdAt">>): Promise<void> {
  const courseRef = doc(db, "courses", id)
  await updateDoc(courseRef, { ...data, updatedAt: serverTimestamp() })
}

export async function deleteCourse(id: string): Promise<void> {
  const courseRef = doc(db, "courses", id)
  await deleteDoc(courseRef)
}

export async function getCoursesByDepartment(departmentId: string): Promise<Course[]> {
  const q = query(collection(db, "courses"), where("departmentId", "==", departmentId))
  const querySnapshot = await getDocs(q)
  const courseList = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Course, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Course
  })
  return courseList
}

export async function getCoursesBySchool(schoolId: string): Promise<Course[]> {
  const q = query(collection(db, "courses"), where("schoolId", "==", schoolId))
  const querySnapshot = await getDocs(q)
  const courseList = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Course, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Course
  })
  return courseList
}

export async function getCoursesByLevel(levelId: string): Promise<Course[]> {
  const q = query(collection(db, "courses"), where("levelId", "==", levelId))
  const querySnapshot = await getDocs(q)
  const courseList = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Course, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Course
  })
  return courseList
}

export async function getCoursesByTeacher(teacherId: string): Promise<Course[]> {
  const q = query(collection(db, "courses"), where("teacherId", "==", teacherId))
  const querySnapshot = await getDocs(q)
  const courseList = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Course, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Course
  })
  return courseList
}

export async function getAllCourses(): Promise<Course[]> {
  const coursesCol = collection(db, "courses")
  const courseSnapshot = await getDocs(coursesCol)
  const courseList = courseSnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<Course, "createdAt" | "updatedAt"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Course
  })
  return courseList
}

// --- Attendance Management ---
export async function addAttendanceRecord(
  studentId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late" | "excused",
  recordedBy: string,
): Promise<AttendanceRecord> {
  const attendanceCol = collection(db, "attendance")

  const newRecord = {
    studentId,
    courseId,
    date, // ✅ keep as Date
    status,
    recordedBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  }

  const docRef = await addDoc(attendanceCol, {
    ...newRecord,
    date: Timestamp.fromDate(date), // ✅ send Timestamp to Firestore
  })

  return {
    id: docRef.id,
    ...newRecord,
    createdAt: formatTimestampToDate(newRecord.createdAt as Timestamp),
    updatedAt: formatTimestampToDate(newRecord.updatedAt as Timestamp),
  } as AttendanceRecord
}

export async function getAttendanceRecordsByCourse(courseId: string): Promise<AttendanceRecord[]> {
  const q = query(collection(db, "attendance"), where("courseId", "==", courseId))
  const querySnapshot = await getDocs(q)
  const records = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<AttendanceRecord, "createdAt" | "updatedAt" | "date"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
      date: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      date: formatTimestampToDate(data.date),
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as AttendanceRecord
  })
  return records
}

export async function getAttendanceRecordsByStudent(studentId: string): Promise<AttendanceRecord[]> {
  const q = query(collection(db, "attendance"), where("studentId", "==", studentId))
  const querySnapshot = await getDocs(q)
  const records = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<AttendanceRecord, "createdAt" | "updatedAt" | "date"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
      date: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      date: formatTimestampToDate(data.date),
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as AttendanceRecord
  })
  return records
}

export async function getAllAttendanceRecords(): Promise<AttendanceRecord[]> {
  const attendanceCol = collection(db, "attendance")
  const querySnapshot = await getDocs(attendanceCol)
  const records = querySnapshot.docs.map((doc) => {
    const data = doc.data() as Omit<AttendanceRecord, "createdAt" | "updatedAt" | "date"> & {
      createdAt: Timestamp
      updatedAt: Timestamp
      date: Timestamp
    }
    return {
      ...data,
      id: doc.id,
      date: formatTimestampToDate(data.date),
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as AttendanceRecord
  })
  return records
}