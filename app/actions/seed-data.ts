"use server"

import { db } from "@/lib/firebase-config"
import { collection, getDocs, doc, serverTimestamp, writeBatch } from "firebase/firestore"
import type { UserRole, Semester } from "@/types/user"

// Helper to generate a matricule number (consistent with firebase-auth)
function generateMatriculeNumber(role: UserRole, index: number): string {
  const prefix = role === "teacher" ? "T" : "S"
  const date = new Date()
  const year = date.getFullYear().toString()
  const month = (date.getMonth() + 1).toString().padStart(2, "0")
  const day = date.getDate().toString().padStart(2, "0")
  const sequentialSuffix = String(index + 1).padStart(4, "0") // Sequential for seeding
  return `${prefix}-${year}${month}${day}-${sequentialSuffix}`
}

// Real university schools and departments
const UNIVERSITY_SCHOOLS = [
  {
    name: "School of Engineering",
    departments: [
      "Department of Computer Science",
      "Department of Electrical Engineering",
      "Department of Mechanical Engineering",
      "Department of Civil Engineering"
    ]
  },
  {
    name: "School of Business",
    departments: [
      "Department of Accounting",
      "Department of Finance",
      "Department of Marketing",
      "Department of Management"
    ]
  },
  {
    name: "School of Arts and Sciences",
    departments: [
      "Department of Mathematics",
      "Department of Physics",
      "Department of Chemistry",
      "Department of Biology"
    ]
  },
  {
    name: "School of Medicine",
    departments: [
      "Department of Medicine",
      "Department of Surgery",
      "Department of Pediatrics",
      "Department of Psychiatry"
    ]
  },
  {
    name: "School of Law",
    departments: [
      "Department of Criminal Law",
      "Department of Civil Law",
      "Department of International Law",
      "Department of Constitutional Law"
    ]
  },
  {
    name: "School of Education",
    departments: [
      "Department of Early Childhood Education",
      "Department of Secondary Education",
      "Department of Special Education",
      "Department of Educational Leadership"
    ]
  },
  {
    name: "School of Architecture",
    departments: [
      "Department of Architecture",
      "Department of Urban Planning",
      "Department of Interior Design",
      "Department of Landscape Architecture"
    ]
  },
  {
    name: "School of Communication",
    departments: [
      "Department of Journalism",
      "Department of Public Relations",
      "Department of Digital Media",
      "Department of Broadcasting"
    ]
  },
  {
    name: "School of Agriculture",
    departments: [
      "Department of Crop Science",
      "Department of Animal Science",
      "Department of Agricultural Economics",
      "Department of Food Science"
    ]
  },
  {
    name: "School of Pharmacy",
    departments: [
      "Department of Pharmaceutical Sciences",
      "Department of Clinical Pharmacy",
      "Department of Pharmacology",
      "Department of Medicinal Chemistry"
    ]
  }
]

export async function seedDatabase() {
  try {
    console.log("Starting database seeding...")

    const schoolsCol = collection(db, "schools")
    const departmentsCol = collection(db, "departments")
    const usersCol = collection(db, "users")
    const coursesCol = collection(db, "courses")

    // Check if data already exists to prevent re-seeding
    const existingSchools = await getDocs(schoolsCol)
    if (!existingSchools.empty) {
      console.log("Database already contains data. Skipping seeding.")
      return { success: true, message: "Database already seeded." }
    }

    const batch = writeBatch(db)

    // 1. Create Schools with real names
    const schoolIds: string[] = []
    for (let i = 0; i < UNIVERSITY_SCHOOLS.length; i++) {
      const school = UNIVERSITY_SCHOOLS[i]
      const newSchoolRef = doc(schoolsCol)
      batch.set(newSchoolRef, {
        name: school.name,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
      schoolIds.push(newSchoolRef.id)
    }
    console.log(`Created ${UNIVERSITY_SCHOOLS.length} schools.`)

    // 2. Create Departments with real names
    const departmentIds: string[] = []
    for (let i = 0; i < UNIVERSITY_SCHOOLS.length; i++) {
      const school = UNIVERSITY_SCHOOLS[i]
      const schoolId = schoolIds[i]
      
      for (let j = 0; j < school.departments.length; j++) {
        const departmentName = school.departments[j]
        const newDeptRef = doc(departmentsCol)
        batch.set(newDeptRef, {
          name: departmentName,
          schoolId: schoolId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
        departmentIds.push(newDeptRef.id)
      }
    }
    console.log(`Created ${departmentIds.length} departments.`)

    // 3. Create 10 Teachers
    const teacherUids: string[] = []
    for (let i = 0; i < 10; i++) {
      const teacherUid = `teacher_uid_${i + 1}` // Mock UID for seeding
      const teacherProfile = {
        email: `teacher${i + 1}@example.com`,
        displayName: `Teacher ${i + 1}`,
        role: "teacher" as UserRole,
        matriculeNumber: generateMatriculeNumber("teacher", i),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      const userRef = doc(usersCol, teacherUid)
      batch.set(userRef, teacherProfile)
      teacherUids.push(teacherUid)
    }
    console.log("Created 10 teachers.")

    // 4. Create 10 Students
    const studentUids: string[] = []
    for (let i = 0; i < 10; i++) {
      const studentUid = `student_uid_${i + 1}` // Mock UID for seeding
      const studentProfile = {
        email: `student${i + 1}@example.com`,
        displayName: `Student ${i + 1}`,
        role: "student" as UserRole,
        matriculeNumber: generateMatriculeNumber("student", i),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      const userRef = doc(usersCol, studentUid)
      batch.set(userRef, studentProfile)
      studentUids.push(studentUid)
    }
    console.log("Created 10 students.")

    // 5. Create 10 Courses, assign teachers and students, and semesters
    const semesters: Semester[] = ["First Semester", "Second Semester"]
    for (let i = 0; i < 10; i++) {
      const courseName = `Course ${i + 1}`
      const departmentId = departmentIds[i % departmentIds.length] // Assign to departments cyclically
      const teacherId = teacherUids[i % teacherUids.length] // Assign to teachers cyclically
      const assignedStudents = studentUids.slice(i, i + 3) // Assign 3 students per course (cyclically)
      const semester = semesters[i % semesters.length] // Assign semesters cyclically

      const newCourseRef = doc(coursesCol)
      batch.set(newCourseRef, {
        name: courseName,
        departmentId: departmentId,
        teacherId: teacherId,
        students: assignedStudents,
        semester: semester,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
    console.log("Created 10 courses.")

    await batch.commit()
    console.log("Database seeding completed successfully!")
    return { success: true, message: "Database seeded successfully!" }
  } catch (error: any) {
    console.error("Error seeding database:", error)
    return { success: false, message: `Failed to seed database: ${error.message}` }
  }
}