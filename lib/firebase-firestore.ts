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
import type { UserProfile, School, Department, Course, AttendanceRecord } from "@/types/user"

// Utility to convert Firestore Timestamp to JavaScript Date
export function formatTimestampToDate(timestamp: Timestamp): Date {
  return timestamp.toDate()
}

// --- User Profile Management ---
export async function createUserProfile(
  uid: string,
  data: Omit<UserProfile, "uid" | "createdAt" | "updatedAt">,
): Promise<UserProfile> {
  const userRef = doc(db, "users", uid)
  const newProfile: UserProfile = {
    uid,
    ...data,
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  }
  await setDoc(userRef, newProfile)
  return {
    ...newProfile,
    createdAt: formatTimestampToDate(newProfile.createdAt as any),
    updatedAt: formatTimestampToDate(newProfile.updatedAt as any),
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
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as UserProfile
  })
  return userList
}

// --- School Management ---
export async function addSchool(name: string, address: string): Promise<School> {
  const schoolsCol = collection(db, "schools")
  const newSchool: Omit<School, "id"> = {
    name,
    address,
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  }
  const docRef = await addDoc(schoolsCol, newSchool)
  return {
    id: docRef.id,
    ...newSchool,
    createdAt: formatTimestampToDate(newSchool.createdAt as any),
    updatedAt: formatTimestampToDate(newSchool.updatedAt as any),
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
      id: docSnap.id,
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as School
  }
  return null
}

export async function updateSchool(id: string, data: Partial<Omit<School, "id" | "createdAt">>): Promise<void> {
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
      id: doc.id,
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as School
  })
  return schoolList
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
    id: docRef.id,
    ...newDepartment,
    createdAt: formatTimestampToDate(newDepartment.createdAt as any),
    updatedAt: formatTimestampToDate(newDepartment.updatedAt as any),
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
      id: docSnap.id,
      ...data,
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
      id: doc.id,
      ...data,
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
      id: doc.id,
      ...data,
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as Department
  })
  return departmentList
}

// --- Course Management ---
export async function addCourse(
  name: string,
  departmentId: string,
  teacherId: string,
  students: string[] = [],
): Promise<Course> {
  const coursesCol = collection(db, "courses")
  const newCourse: Omit<Course, "id"> = {
    name,
    departmentId,
    teacherId,
    students,
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  }
  const docRef = await addDoc(coursesCol, newCourse)
  return {
    id: docRef.id,
    ...newCourse,
    createdAt: formatTimestampToDate(newCourse.createdAt as any),
    updatedAt: formatTimestampToDate(newCourse.updatedAt as any),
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
      id: docSnap.id,
      ...data,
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
      id: doc.id,
      ...data,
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
      id: doc.id,
      ...data,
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
      id: doc.id,
      ...data,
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
  const newRecord: Omit<AttendanceRecord, "id"> = {
    studentId,
    courseId,
    date: Timestamp.fromDate(date),
    status,
    recordedBy,
    createdAt: serverTimestamp() as any,
    updatedAt: serverTimestamp() as any,
  }
  const docRef = await addDoc(attendanceCol, newRecord)
  return {
    id: docRef.id,
    ...newRecord,
    createdAt: formatTimestampToDate(newRecord.createdAt as any),
    updatedAt: formatTimestampToDate(newRecord.updatedAt as any),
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
      id: doc.id,
      ...data,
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
      id: doc.id,
      ...data,
      date: formatTimestampToDate(data.date),
      createdAt: formatTimestampToDate(data.createdAt),
      updatedAt: formatTimestampToDate(data.updatedAt),
    } as AttendanceRecord
  })
  return records
}
