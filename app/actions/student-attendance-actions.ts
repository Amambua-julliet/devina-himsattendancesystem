"use server";

import { db, Timestamp, documentId } from "@/lib/firebase-config";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import type { Course, AttendanceRecord, UserProfile } from "@/types/user";

// Helper function to convert Firestore data
const formatDocData = (doc: any) => ({
  ...doc.data(),
  id: doc.id,
  createdAt: doc.data().createdAt?.toDate() || new Date(),
  updatedAt: doc.data().updatedAt?.toDate() || new Date(),
});

// Get all teachers for admin selection
export async function getAllTeachersForSelection(): Promise<Array<{
  uid: string;
  displayName: string;
  email: string;
  schoolName?: string;
  departmentName?: string;
}>> {
  try {
    const q = query(
      collection(db, "users"),
      where("role", "==", "teacher")
    );
    const snapshot = await getDocs(q);
    const teachers = snapshot.docs.map(formatDocData) as UserProfile[];

    // Get additional details for each teacher
    const teachersWithDetails = await Promise.all(
      teachers.map(async (teacher) => {
        try {
          // Get school name
          let schoolName = "Unknown School";
          if (teacher.schoolId) {
            const schoolDoc = await getDoc(doc(db, "schools", teacher.schoolId));
            if (schoolDoc.exists()) {
              schoolName = schoolDoc.data().name || "Unknown School";
            }
          }

          // Get department name
          let departmentName = "Unknown Department";
          if (teacher.departmentId) {
            const deptDoc = await getDoc(doc(db, "departments", teacher.departmentId));
            if (deptDoc.exists()) {
              departmentName = deptDoc.data().name || "Unknown Department";
            }
          }

          return {
            uid: teacher.uid,
            displayName: teacher.displayName,
            email: teacher.email,
            schoolName,
            departmentName
          };
        } catch (error) {
          console.error(`Error processing teacher ${teacher.uid}:`, error);
          return {
            uid: teacher.uid,
            displayName: teacher.displayName,
            email: teacher.email,
            schoolName: "Unknown School",
            departmentName: "Unknown Department"
          };
        }
      })
    );

    return teachersWithDetails;
  } catch (error) {
    console.error("Error fetching teachers for selection:", error);
    throw new Error("Failed to fetch teachers");
  }
}

// Get courses taught by a specific teacher with additional details
export async function getTeacherCoursesWithDetails(teacherId: string): Promise<Array<Course & {
  schoolName?: string;
  departmentName?: string;
  levelName?: string;
}>> {
  try {
    const q = query(
      collection(db, "courses"),
      where("teacherId", "==", teacherId)
    );
    const snapshot = await getDocs(q);
    const courses = snapshot.docs.map(formatDocData) as Course[];

    // Get additional details for each course
    const coursesWithDetails = await Promise.all(
      courses.map(async (course) => {
        try {
          // Get school name
          let schoolName = course.schoolName || "Unknown School";
          if (!schoolName || schoolName === "Unknown School") {
            if (course.schoolId) {
              const schoolDoc = await getDoc(doc(db, "schools", course.schoolId));
              if (schoolDoc.exists()) {
                schoolName = schoolDoc.data().name || "Unknown School";
              }
            }
          }

          // Get department name
          let departmentName = course.departmentName || "Unknown Department";
          if (!departmentName || departmentName === "Unknown Department") {
            if (course.departmentId) {
              const deptDoc = await getDoc(doc(db, "departments", course.departmentId));
              if (deptDoc.exists()) {
                departmentName = deptDoc.data().name || "Unknown Department";
              }
            }
          }

          // Get level name
          let levelName = course.levelName || "Unknown Level";
          if (!levelName || levelName === "Unknown Level") {
            if (course.levelId) {
              const levelDoc = await getDoc(doc(db, "levels", course.levelId));
              if (levelDoc.exists()) {
                levelName = levelDoc.data().name || "Unknown Level";
              }
            }
          }

          return {
            ...course,
            schoolName,
            departmentName,
            levelName
          };
        } catch (error) {
          console.error(`Error processing course ${course.id}:`, error);
          return {
            ...course,
            schoolName: course.schoolName || "Unknown School",
            departmentName: course.departmentName || "Unknown Department",
            levelName: course.levelName || "Unknown Level"
          };
        }
      })
    );

    return coursesWithDetails;
  } catch (error) {
    console.error("Error fetching teacher courses:", error);
    throw new Error("Failed to fetch teacher courses");
  }
}

// Get student attendance records for a specific course with student details
export async function getStudentAttendanceForCourse(courseId: string): Promise<{
  course: Course & { schoolName?: string; departmentName?: string; levelName?: string };
  attendanceData: Array<{
    student: UserProfile;
    attendanceRecords: AttendanceRecord[];
    attendanceStats: {
      totalRecords: number;
      presentCount: number;
      absentCount: number;
      lateCount: number;
      excusedCount: number;
      attendanceRate: number;
    };
  }>;
  overallStats: {
    totalStudents: number;
    totalRecords: number;
    averageAttendanceRate: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
  };
}> {
  try {
    // Get course details
    const courseDoc = await getDoc(doc(db, "courses", courseId));
    if (!courseDoc.exists()) {
      throw new Error("Course not found");
    }

    const courseData = formatDocData(courseDoc) as Course;
    
    // Get additional course details
    let schoolName = courseData.schoolName || "Unknown School";
    let departmentName = courseData.departmentName || "Unknown Department";
    let levelName = courseData.levelName || "Unknown Level";

    if (courseData.schoolId && (!schoolName || schoolName === "Unknown School")) {
      const schoolDoc = await getDoc(doc(db, "schools", courseData.schoolId));
      if (schoolDoc.exists()) {
        schoolName = schoolDoc.data().name || "Unknown School";
      }
    }

    if (courseData.departmentId && (!departmentName || departmentName === "Unknown Department")) {
      const deptDoc = await getDoc(doc(db, "departments", courseData.departmentId));
      if (deptDoc.exists()) {
        departmentName = deptDoc.data().name || "Unknown Department";
      }
    }

    if (courseData.levelId && (!levelName || levelName === "Unknown Level")) {
      const levelDoc = await getDoc(doc(db, "levels", courseData.levelId));
      if (levelDoc.exists()) {
        levelName = levelDoc.data().name || "Unknown Level";
      }
    }

    const course = {
      ...courseData,
      schoolName,
      departmentName,
      levelName
    };

    // Get all attendance records for this course
    const attendanceQuery = query(
      collection(db, "attendance"),
      where("courseId", "==", courseId)
    );
    const attendanceSnapshot = await getDocs(attendanceQuery);
    const allAttendanceRecords = attendanceSnapshot.docs.map(doc => ({
      ...formatDocData(doc),
      date: doc.data().date?.toDate() || new Date(),
    })) as AttendanceRecord[];

    // Get student IDs from course
    const studentIds = courseData.students || [];
    if (studentIds.length === 0) {
      return {
        course,
        attendanceData: [],
        overallStats: {
          totalStudents: 0,
          totalRecords: 0,
          averageAttendanceRate: 0,
          presentCount: 0,
          absentCount: 0,
          lateCount: 0,
          excusedCount: 0
        }
      };
    }

    // Get student details in batches
    const batchSize = 10;
    const students: UserProfile[] = [];

    for (let i = 0; i < studentIds.length; i += batchSize) {
      const batch = studentIds.slice(i, i + batchSize);
      const q = query(
        collection(db, "users"),
        where(documentId(), "in", batch)
      );
      const snapshot = await getDocs(q);
      snapshot.forEach(doc => {
        students.push(formatDocData(doc) as UserProfile);
      });
    }

    // Process attendance data for each student
    const attendanceData = students.map(student => {
      const studentRecords = allAttendanceRecords.filter(record => record.studentId === student.uid);
      
      const presentCount = studentRecords.filter(r => r.status === "present").length;
      const absentCount = studentRecords.filter(r => r.status === "absent").length;
      const lateCount = studentRecords.filter(r => r.status === "late").length;
      const excusedCount = studentRecords.filter(r => r.status === "excused").length;
      const totalRecords = studentRecords.length;
      const attendanceRate = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

      return {
        student,
        attendanceRecords: studentRecords.sort((a, b) => b.date.getTime() - a.date.getTime()),
        attendanceStats: {
          totalRecords,
          presentCount,
          absentCount,
          lateCount,
          excusedCount,
          attendanceRate
        }
      };
    });

    // Calculate overall statistics
    const totalRecords = allAttendanceRecords.length;
    const presentCount = allAttendanceRecords.filter(r => r.status === "present").length;
    const absentCount = allAttendanceRecords.filter(r => r.status === "absent").length;
    const lateCount = allAttendanceRecords.filter(r => r.status === "late").length;
    const excusedCount = allAttendanceRecords.filter(r => r.status === "excused").length;
    const averageAttendanceRate = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

    const overallStats = {
      totalStudents: students.length,
      totalRecords,
      averageAttendanceRate,
      presentCount,
      absentCount,
      lateCount,
      excusedCount
    };

    return {
      course,
      attendanceData,
      overallStats
    };
  } catch (error) {
    console.error("Error fetching student attendance for course:", error);
    throw new Error("Failed to fetch student attendance data");
  }
}

// Get attendance records for a specific date range
export async function getStudentAttendanceByDateRange(
  courseId: string,
  startDate: Date,
  endDate: Date
): Promise<AttendanceRecord[]> {
  try {
    const q = query(
      collection(db, "attendance"),
      where("courseId", "==", courseId)
    );
    const snapshot = await getDocs(q);
    const records = snapshot.docs.map(doc => ({
      ...formatDocData(doc),
      date: doc.data().date?.toDate() || new Date(),
    })) as AttendanceRecord[];

    // Filter by date range
    return records.filter(record => 
      record.date >= startDate && record.date <= endDate
    ).sort((a, b) => b.date.getTime() - a.date.getTime());
  } catch (error) {
    console.error("Error fetching attendance by date range:", error);
    throw new Error("Failed to fetch attendance records");
  }
}