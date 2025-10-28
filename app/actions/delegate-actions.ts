// app/actions/delegate-actions.ts
"use server";

import { db, Timestamp, documentId } from "@/lib/firebase-config";
import { adminDb, adminTimestamp } from "@/lib/firebase-admin";
import { collection, query, where, getDocs, doc, getDoc, addDoc } from "firebase/firestore";
import type { AttendanceRecord, Course, UserProfile, Department, Level, School, TeacherAttendanceRecord } from "@/types/user";
import { formatTimestampToDate } from "@/lib/firebase-firestore";
import type { QueryDocumentSnapshot, DocumentData } from "firebase/firestore";

// Get all schools
export async function getAllSchools(): Promise<School[]> {
  try {
    const schoolsRef = collection(db, "schools");
    const snapshot = await getDocs(schoolsRef);

    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as School[];
  } catch (error) {
    console.error("Error fetching schools:", error);
    throw new Error("Failed to fetch schools");
  }
}

// Get departments for a specific school
export async function getDepartmentsBySchool(schoolId: string): Promise<Department[]> {
  try {
    const departmentsRef = collection(db, "departments");
    const q = query(departmentsRef, where("schoolId", "==", schoolId));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as Department[];
  } catch (error) {
    console.error("Error fetching departments:", error);
    throw new Error("Failed to fetch departments");
  }
}

// Get levels for a specific department
export async function getLevelsByDepartment(departmentId: string): Promise<Level[]> {
  try {
    const levelsRef = collection(db, "levels");
    const q = query(levelsRef, where("departmentId", "==", departmentId));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as Level[];
  } catch (error) {
    console.error("Error fetching levels:", error);
    throw new Error("Failed to fetch levels");
  }
}

// Get all levels from the database
export async function getAllLevels(): Promise<Level[]> {
  try {
    const levelsRef = collection(db, "levels");
    const snapshot = await getDocs(levelsRef);

    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as Level[];
  } catch (error) {
    console.error("Error fetching all levels:", error);
    throw new Error("Failed to fetch all levels");
  }
}

// Get courses for delegate by school, department, and level
export async function getDelegateCoursesByFilters(
  delegateId: string,
  schoolId?: string,
  departmentId?: string,
  levelId?: string
): Promise<Course[]> {
  // First get the delegate's profile to get their school and department
  const delegateDoc = await getDoc(doc(db, "users", delegateId));
  if (!delegateDoc.exists()) {
    throw new Error("Delegate profile not found");
  }
  const delegateData = delegateDoc.data() as UserProfile;
  const delegateSchoolId = delegateData.schoolId;
  const delegateDepartmentId = delegateData.departmentId;

  let q = query(collection(db, "courses"), where("schoolId", "==", delegateSchoolId), where("departmentId", "==", delegateDepartmentId));

  if (schoolId) {
    q = query(q, where("schoolId", "==", schoolId));
  }
  if (departmentId) {
    q = query(q, where("departmentId", "==", departmentId));
  }
  if (levelId) {
    q = query(q, where("levelId", "==", levelId));
  }

  const snapshot = await getDocs(q);
  const courses = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: formatTimestampToDate(doc.data().createdAt),
    updatedAt: formatTimestampToDate(doc.data().updatedAt),
  })) as Course[];

  // Get all departments, levels, and schools for the courses
  const departmentIds = Array.from(new Set(courses.map(course => course.departmentId)));
  const levelIds = Array.from(new Set(courses.map(course => course.levelId)));
  const schoolIds = Array.from(new Set(courses.map(course => course.schoolId)));

  // Fetch departments
  let departments: Department[] = [];
  if (departmentIds.length > 0) {
    // Process in batches of 10 (Firestore limit)
    for (let i = 0; i < departmentIds.length; i += 10) {
      const batch = departmentIds.slice(i, i + 10);
      const deptSnapshot = await getDocs(query(collection(db, "departments"), where(documentId(), "in", batch)));

      departments = [
        ...departments,
        ...deptSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: formatTimestampToDate(doc.data().createdAt),
          updatedAt: formatTimestampToDate(doc.data().updatedAt),
        })) as Department[]
      ];
    }
  }

  // Fetch levels
  let levels: Level[] = [];
  if (levelIds.length > 0) {
    // Process in batches of 10 (Firestore limit)
    for (let i = 0; i < levelIds.length; i += 10) {
      const batch = levelIds.slice(i, i + 10);
      const levelSnapshot = await getDocs(query(collection(db, "levels"), where(documentId(), "in", batch)));

      levels = [
        ...levels,
        ...levelSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: formatTimestampToDate(doc.data().createdAt),
          updatedAt: formatTimestampToDate(doc.data().updatedAt),
        })) as Level[]
      ];
    }
  }

  // Fetch schools
  let schools: School[] = [];
  if (schoolIds.length > 0) {
    // Process in batches of 10 (Firestore limit)
    for (let i = 0; i < schoolIds.length; i += 10) {
      const batch = schoolIds.slice(i, i + 10);
      const schoolSnapshot = await getDocs(query(collection(db, "schools"), where(documentId(), "in", batch)));

      schools = [
        ...schools,
        ...schoolSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: formatTimestampToDate(doc.data().createdAt),
          updatedAt: formatTimestampToDate(doc.data().updatedAt),
        })) as School[]
      ];
    }
  }

  // Attach department, level, and school names to courses
  return courses.map(course => ({
    ...course,
    departmentName: departments.find(d => d.id === course.departmentId)?.name || "Unknown Department",
    levelName: levels.find(l => l.id === course.levelId)?.name || "Unknown Level",
    schoolName: schools.find(s => s.id === course.schoolId)?.name || "Unknown School"
  }));
}

// Get courses assigned to a class delegate with department and level information
export async function getDelegateCourses(delegateId: string): Promise<Course[]> {
  // First get the delegate's profile to get their school and department
  const delegateDoc = await getDoc(doc(db, "users", delegateId));
  if (!delegateDoc.exists()) {
    throw new Error("Delegate profile not found");
  }
  const delegateData = delegateDoc.data() as UserProfile;
  const delegateSchoolId = delegateData.schoolId;
  const delegateDepartmentId = delegateData.departmentId;

  const coursesRef = collection(db, "courses");
  const q = query(coursesRef, where("schoolId", "==", delegateSchoolId), where("departmentId", "==", delegateDepartmentId));
  const snapshot = await getDocs(q);
  const courses = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: formatTimestampToDate(doc.data().createdAt),
    updatedAt: formatTimestampToDate(doc.data().updatedAt),
  })) as Course[];

  // Get all departments, levels, and schools for the courses
  const departmentIds = Array.from(new Set(courses.map(course => course.departmentId)));
  const levelIds = Array.from(new Set(courses.map(course => course.levelId)));
  const schoolIds = Array.from(new Set(courses.map(course => course.schoolId)));

  // Fetch departments
  let departments: Department[] = [];
  if (departmentIds.length > 0) {
    // Process in batches of 10 (Firestore limit)
    for (let i = 0; i < departmentIds.length; i += 10) {
      const batch = departmentIds.slice(i, i + 10);
      const deptSnapshot = await getDocs(query(collection(db, "departments"), where(documentId(), "in", batch)));

      departments = [
        ...departments,
        ...deptSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: formatTimestampToDate(doc.data().createdAt),
          updatedAt: formatTimestampToDate(doc.data().updatedAt),
        })) as Department[]
      ];
    }
  }

  // Fetch levels
  let levels: Level[] = [];
  if (levelIds.length > 0) {
    // Process in batches of 10 (Firestore limit)
    for (let i = 0; i < levelIds.length; i += 10) {
      const batch = levelIds.slice(i, i + 10);
      const levelSnapshot = await getDocs(query(collection(db, "levels"), where(documentId(), "in", batch)));

      levels = [
        ...levels,
        ...levelSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: formatTimestampToDate(doc.data().createdAt),
          updatedAt: formatTimestampToDate(doc.data().updatedAt),
        })) as Level[]
      ];
    }
  }

  // Fetch schools
  let schools: School[] = [];
  if (schoolIds.length > 0) {
    // Process in batches of 10 (Firestore limit)
    for (let i = 0; i < schoolIds.length; i += 10) {
      const batch = schoolIds.slice(i, i + 10);
      const schoolSnapshot = await getDocs(query(collection(db, "schools"), where(documentId(), "in", batch)));

      schools = [
        ...schools,
        ...schoolSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: formatTimestampToDate(doc.data().createdAt),
          updatedAt: formatTimestampToDate(doc.data().updatedAt),
        })) as School[]
      ];
    }
  }

  // Attach department, level, and school names to courses
  return courses.map(course => ({
    ...course,
    departmentName: departments.find(d => d.id === course.departmentId)?.name || "Unknown Department",
    levelName: levels.find(l => l.id === course.levelId)?.name || "Unknown Level",
    schoolName: schools.find(s => s.id === course.schoolId)?.name || "Unknown School"
  }));
}

// Get all teachers
export async function getAllTeachers(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, "users"), where("role", "==", "teacher"));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      uid: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as UserProfile[];
  } catch (error) {
    console.error("Error fetching teachers:", error);
    throw new Error("Failed to fetch teachers");
  }
}

// Get teacher for a specific course
export async function getCourseTeacher(courseId: string): Promise<UserProfile | null> {
  try {
    const courseDocRef = doc(db, "courses", courseId);
    const courseDoc = await getDoc(courseDocRef);
    if (!courseDoc.exists()) {
      return null;
    }

    const courseData = courseDoc.data() as Course;
    if (!courseData.teacherId) {
      return null;
    }

    const teacherDocRef = doc(db, "users", courseData.teacherId);
    const teacherDoc = await getDoc(teacherDocRef);
    if (!teacherDoc.exists()) {
      return null;
    }

    return {
      uid: teacherDoc.id,
      ...teacherDoc.data(),
      createdAt: formatTimestampToDate(teacherDoc.data()?.createdAt),
      updatedAt: formatTimestampToDate(teacherDoc.data()?.updatedAt),
    } as UserProfile;
  } catch (error) {
    console.error("Error fetching course teacher:", error);
    throw new Error("Failed to fetch course teacher");
  }
}

// Get students enrolled in a specific course (excluding the delegate themselves)
export async function getStudentsInCourseForDelegate(courseId: string, delegateId: string): Promise<UserProfile[]> {
  try {
    const courseDocRef = doc(db, "courses", courseId);
    const courseDoc = await getDoc(courseDocRef);
    if (!courseDoc.exists()) {
      return [];
    }
    const courseData = courseDoc.data() as Course;
    if (!courseData.students || courseData.students.length === 0) {
      return [];
    }

    // Filter out the delegate themselves
    const studentIds = courseData.students.filter(id => id !== delegateId);
    if (studentIds.length === 0) {
      return [];
    }

    // Process students in batches of 10 (Firestore limit)
    let students: UserProfile[] = [];

    for (let i = 0; i < studentIds.length; i += 10) {
      const batch = studentIds.slice(i, i + 10);
  const q = query(collection(db, "users"), where(documentId(), "in", batch));
      const snapshot = await getDocs(q);

      const batchStudents = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
        uid: doc.id,
        ...doc.data(),
        createdAt: formatTimestampToDate(doc.data().createdAt),
        updatedAt: formatTimestampToDate(doc.data().updatedAt),
      })) as UserProfile[];

      students = [...students, ...batchStudents];
    }

    return students;
  } catch (error) {
    console.error("Error fetching students for delegate:", error);
    throw new Error("Failed to fetch students");
  }
}

// Record attendance (similar to teacher's function)
export async function recordAttendanceDelegate(
  studentId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late" | "excused",
  recordedBy: string,
): Promise<AttendanceRecord> {
  try {
    const newRecord = {
      studentId,
      courseId,
      date: Timestamp.fromDate(date),
      status,
      recordedBy,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, "attendance"), newRecord);
    return {
      id: docRef.id,
      ...newRecord,
      createdAt: formatTimestampToDate(newRecord.createdAt),
      updatedAt: formatTimestampToDate(newRecord.updatedAt),
      date: formatTimestampToDate(newRecord.date),
    } as AttendanceRecord;
  } catch (error) {
    console.error("Error recording attendance for delegate:", error);
    throw new Error("Failed to record attendance");
  }
}

// Get attendance records for a specific course (similar to teacher's function)
export async function getCourseAttendanceRecordsDelegate(courseId: string): Promise<AttendanceRecord[]> {
  try {
    const q = query(collection(db, "attendance"), where("courseId", "==", courseId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      date: formatTimestampToDate(doc.data().date),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as AttendanceRecord[];
  } catch (error) {
    console.error("Error fetching attendance records for delegate:", error);
    throw new Error("Failed to fetch attendance records");
  }
}

// Export attendance records as CSV
export async function exportAttendanceAsCSV(courseId: string, delegateId: string, courseName?: string): Promise<string> {
  try {
    // Get attendance records
    const records = await getCourseAttendanceRecordsDelegate(courseId);

    // Get students in the course (excluding the delegate)
    const students = await getStudentsInCourseForDelegate(courseId, delegateId);

    // Create a map of student IDs to student info for quick lookup
    const studentMap = new Map();
    students.forEach(student => {
      studentMap.set(student.uid, { name: student.displayName, email: student.email });
    });

    // Create CSV header
    const displayCourseName = courseName || "Unknown Course";
    let csv = `Course: ${displayCourseName}\n`;
    csv += "Date,Student Name,Student Email,Status,Recorded By\n";

    // Create CSV rows
    const rows = records.map(record => {
      const student = studentMap.get(record.studentId) || { name: "Unknown Student", email: "Unknown Email" };
      const dateStr = formatDate(record.date, "yyyy-MM-dd");
      return [
        dateStr,
        student.name,
        student.email,
        record.status,
        record.recordedBy || "Unknown"
      ];
    });

    // Sort rows by date
    rows.sort((a, b) => a[0].localeCompare(b[0]));

    // Combine headers and rows
    const csvContent = [csv, ...rows.map(row => row.map(field => `"${field}"`).join(","))].join("");

    return csvContent;
  } catch (error) {
    console.error("Error exporting attendance:", error);
    throw new Error("Failed to export attendance records");
  }
}

// Record teacher attendance for a course (delegate version)
export async function recordTeacherAttendanceDelegate(
  teacherId: string,
  courseId: string,
  date: Date,
  status: "present" | "absent" | "late",
  recordedBy: string,
  arrivalTime?: Date,
): Promise<TeacherAttendanceRecord> {
  try {
    const newRecord = {
      teacherId,
      courseId, // Add courseId to link teacher attendance to specific course
      date: Timestamp.fromDate(date),
      arrivalTime: arrivalTime ? Timestamp.fromDate(arrivalTime) : Timestamp.now(),
      status,
      recordedBy,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    const docRef = await addDoc(collection(db, "teacher_attendance"), newRecord);
    return {
      id: docRef.id,
      ...newRecord,
      createdAt: formatTimestampToDate(newRecord.createdAt),
      updatedAt: formatTimestampToDate(newRecord.updatedAt),
      date: formatTimestampToDate(newRecord.date),
      arrivalTime: formatTimestampToDate(newRecord.arrivalTime),
    } as TeacherAttendanceRecord;
  } catch (error) {
    console.error("Error recording teacher attendance for delegate:", error);
    throw new Error("Failed to record teacher attendance");
  }
}

// Get teacher attendance records for a specific course and date
export async function getTeacherAttendanceRecordsDelegate(courseId: string, date: Date): Promise<TeacherAttendanceRecord[]> {
  try {
    const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const q = query(
      collection(db, "teacher_attendance"),
      where("courseId", "==", courseId),
      where("date", ">=", Timestamp.fromDate(startOfDay)),
      where("date", "<", Timestamp.fromDate(endOfDay))
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      date: formatTimestampToDate(doc.data().date),
      arrivalTime: formatTimestampToDate(doc.data().arrivalTime),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as TeacherAttendanceRecord[];
  } catch (error) {
    console.error("Error fetching teacher attendance records for delegate:", error);
    throw new Error("Failed to fetch teacher attendance records");
  }
}

// Get courses by teacher and level name for delegate
export async function getDelegateCoursesByTeacherAndLevel(
  delegateId: string,
  teacherId: string,
  levelName?: string,
  schoolId?: string,
  departmentId?: string
): Promise<Course[]> {
  try {
    // Now get courses that match teacher
    let q = query(
      collection(db, "courses"),
      where("teacherId", "==", teacherId)
    );

    if (schoolId) {
      q = query(q, where("schoolId", "==", schoolId));
    }
    if (departmentId) {
      q = query(q, where("departmentId", "==", departmentId));
    }

    // If levelName is provided and not empty, filter by level
    if (levelName && levelName.trim()) {
      // First get all levels to find the level ID by name
      const levelsRef = collection(db, "levels");
      let levelQuery = query(levelsRef);
      if (schoolId) {
        levelQuery = query(levelQuery, where("schoolId", "==", schoolId));
      }
      if (departmentId) {
        levelQuery = query(levelQuery, where("departmentId", "==", departmentId));
      }
      const levelSnapshot = await getDocs(levelQuery);
      const levels = levelSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
        id: doc.id,
        ...doc.data(),
      })) as Level[];

      // Find level by name (case insensitive)
      const level = levels.find(l => l.name.toLowerCase() === levelName.toLowerCase());
      if (level) {
        q = query(q, where("levelId", "==", level.id));
      }
      // If level not found, don't filter by level (show all courses for the teacher)
    }

    const snapshot = await getDocs(q);
    const courses = snapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: formatTimestampToDate(doc.data().createdAt),
      updatedAt: formatTimestampToDate(doc.data().updatedAt),
    })) as Course[];

    // Get all departments, levels, and schools for the courses
    const departmentIds = Array.from(new Set(courses.map(course => course.departmentId)));
    const levelIds = Array.from(new Set(courses.map(course => course.levelId)));
    const schoolIds = Array.from(new Set(courses.map(course => course.schoolId)));

    // Fetch departments
    let departments: Department[] = [];
    if (departmentIds.length > 0) {
      for (let i = 0; i < departmentIds.length; i += 10) {
        const batch = departmentIds.slice(i, i + 10);
        const deptSnapshot = await getDocs(query(collection(db, "departments"), where(documentId(), "in", batch)));
        departments = [
          ...departments,
          ...deptSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
            id: doc.id,
            ...doc.data(),
            createdAt: formatTimestampToDate(doc.data().createdAt),
            updatedAt: formatTimestampToDate(doc.data().updatedAt),
          })) as Department[]
        ];
      }
    }

    // Fetch levels
    let fetchedLevels: Level[] = [];
    if (levelIds.length > 0) {
      for (let i = 0; i < levelIds.length; i += 10) {
        const batch = levelIds.slice(i, i + 10);
        const levelSnapshot = await getDocs(query(collection(db, "levels"), where(documentId(), "in", batch)));
        fetchedLevels = [
          ...fetchedLevels,
          ...levelSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
            id: doc.id,
            ...doc.data(),
            createdAt: formatTimestampToDate(doc.data().createdAt),
            updatedAt: formatTimestampToDate(doc.data().updatedAt),
          })) as Level[]
        ];
      }
    }

    // Fetch schools
    let schools: School[] = [];
    if (schoolIds.length > 0) {
      for (let i = 0; i < schoolIds.length; i += 10) {
        const batch = schoolIds.slice(i, i + 10);
        const schoolSnapshot = await getDocs(query(collection(db, "schools"), where(documentId(), "in", batch)));
        schools = [
          ...schools,
          ...schoolSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
            id: doc.id,
            ...doc.data(),
            createdAt: formatTimestampToDate(doc.data().createdAt),
            updatedAt: formatTimestampToDate(doc.data().updatedAt),
          })) as School[]
        ];
      }
    }

    // Attach department, level, and school names to courses
    return courses.map(course => ({
      ...course,
      departmentName: departments.find(d => d.id === course.departmentId)?.name || "Unknown Department",
      levelName: fetchedLevels.find(l => l.id === course.levelId)?.name || "Unknown Level",
      schoolName: schools.find(s => s.id === course.schoolId)?.name || "Unknown School"
    }));
  } catch (error) {
    console.error("Error fetching delegate courses by teacher and level:", error);
    throw new Error("Failed to fetch courses");
  }
}

// Get students under a teacher for delegate (similar to admin - no school/department filtering)
export async function getStudentsUnderTeacherForDelegate(delegateId: string, teacherId: string): Promise<Array<UserProfile & { courseName: string; courseId: string }>> {
  try {
    // Get courses taught by the teacher (similar to admin functionality)
    const coursesRef = collection(db, "courses");
    const q = query(coursesRef, where("teacherId", "==", teacherId));
    const coursesSnapshot = await getDocs(q);
    const courses = coursesSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
      id: doc.id,
      ...doc.data(),
    })) as Course[];

    if (courses.length === 0) {
      return [];
    }

    // Get all students from these courses, excluding the delegate
    const studentMap = new Map<string, UserProfile & { courseName: string; courseId: string }>();

    for (const course of courses) {
      if (!course.students || course.students.length === 0) {
        continue;
      }

      // Filter out the delegate themselves
      const studentIds = course.students.filter(id => id !== delegateId);
      if (studentIds.length === 0) {
        continue;
      }

      // Process students in batches of 10 (Firestore limit)
      for (let i = 0; i < studentIds.length; i += 10) {
        const batch = studentIds.slice(i, i + 10);
        const studentQuery = query(collection(db, "users"), where(documentId(), "in", batch));
        const studentSnapshot = await getDocs(studentQuery);

        const batchStudents = studentSnapshot.docs.map((doc: QueryDocumentSnapshot<DocumentData>) => ({
          uid: doc.id,
          ...doc.data(),
          courseName: course.name,
          courseId: course.id,
          createdAt: formatTimestampToDate(doc.data().createdAt),
          updatedAt: formatTimestampToDate(doc.data().updatedAt),
        })) as Array<UserProfile & { courseName: string; courseId: string }>;

        // Add to map to ensure uniqueness by uid
        batchStudents.forEach(student => {
          if (!studentMap.has(student.uid)) {
            studentMap.set(student.uid, student);
          }
        });
      }
    }

    return Array.from(studentMap.values());
  } catch (error) {
    console.error("Error fetching students under teacher for delegate:", error);
    throw new Error("Failed to fetch students");
  }
}

// Helper function to format date
function formatDate(date: Date, formatStr: string): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  if (formatStr === "yyyy-MM-dd") {
    return `${year}-${month}-${day}`;
  }

  return `${year}-${month}-${day}`;
}
