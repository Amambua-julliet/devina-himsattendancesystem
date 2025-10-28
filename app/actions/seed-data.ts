"use server"

import { adminDb } from "@/lib/firebase-admin"
import { db } from "@/lib/firebase-config"
import { collection, getDocs, doc, serverTimestamp, writeBatch } from "firebase/firestore"
import type { Semester } from "@/types/user"

// Helper to generate a matricule number (consistent with firebase-auth)
function generateMatriculeNumber(role: "student" | "teacher" | "monitor" | "admin", index: number): string {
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
    const levelsCol = collection(db, "levels")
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

    // 3. Create Levels for each school
    const levelNames = ["100 Level", "200 Level", "300 Level", "400 Level", "500 Level"]
    const levelIds: string[] = []
    
    for (let i = 0; i < schoolIds.length; i++) {
      const schoolId = schoolIds[i]
      
      for (let j = 0; j < levelNames.length; j++) {
        const levelName = levelNames[j]
        const newLevelRef = doc(levelsCol)
        batch.set(newLevelRef, {
          name: levelName,
          schoolId: schoolId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
        levelIds.push(newLevelRef.id)
      }
    }
    console.log(`Created ${levelIds.length} levels.`)

    // 4. Create 10 Teachers with realistic names and emails
    const teacherNames = [
      { name: "John Smith", email: "john.smith@university.edu" },
      { name: "Maria Rodriguez", email: "m.rodriguez@university.edu" },
      { name: "David Johnson", email: "d.johnson@university.edu" },
      { name: "Sarah Chen", email: "s.chen@university.edu" },
      { name: "Michael Okonkwo", email: "m.okonkwo@university.edu" },
      { name: "Emily Patel", email: "e.patel@university.edu" },
      { name: "James Wilson", email: "j.wilson@university.edu" },
      { name: "Fatima Al-Hassan", email: "f.alhassan@university.edu" },
      { name: "Robert Kim", email: "r.kim@university.edu" },
      { name: "Sophia Nguyen", email: "s.nguyen@university.edu" }
    ];

    const teacherUids: string[] = []
    for (let i = 0; i < teacherNames.length; i++) {
      const teacherUid = `teacher_uid_${i + 1}` // Mock UID for seeding
      const schoolIndex = Math.floor(i / 2) % schoolIds.length // Distribute teachers across schools
      const schoolId = schoolIds[schoolIndex]
      const departmentIndex = (schoolIndex * 4 + i) % departmentIds.length
      const departmentId = departmentIds[departmentIndex]

      const teacherProfile = {
        email: teacherNames[i].email,
        displayName: teacherNames[i].name,
        role: "teacher",
        schoolId: schoolId,
        departmentId: departmentId,
        courseIds: [], // Will be populated when courses are assigned
        matriculeNumber: generateMatriculeNumber("teacher", i),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      const userRef = doc(usersCol, teacherUid)
      batch.set(userRef, teacherProfile)
      teacherUids.push(teacherUid)
    }
    console.log(`Created ${teacherNames.length} teachers.`)

    // 5. Create 10 Students with realistic names and emails
    const studentNames = [
      { name: "Emma Thompson", email: "e.thompson@university.edu" },
      { name: "Carlos Mendez", email: "c.mendez@university.edu" },
      { name: "Aisha Kamara", email: "a.kamara@university.edu" },
      { name: "Wei Zhang", email: "w.zhang@university.edu" },
      { name: "Olivia Johnson", email: "o.johnson@university.edu" },
      { name: "Mohammed Al-Farsi", email: "m.alfarsi@university.edu" },
      { name: "Priya Sharma", email: "p.sharma@university.edu" },
      { name: "Daniel Lee", email: "d.lee@university.edu" },
      { name: "Isabella Garcia", email: "i.garcia@university.edu" },
      { name: "Kwame Osei", email: "k.osei@university.edu" }
    ];

    const studentUids: string[] = []
    for (let i = 0; i < studentNames.length; i++) {
      const studentUid = `student_uid_${i + 1}` // Mock UID for seeding
      const schoolIndex = Math.floor(i / 2) % schoolIds.length // Distribute students across schools
      const schoolId = schoolIds[schoolIndex]
      const departmentIndex = (schoolIndex * 4 + i) % departmentIds.length
      const departmentId = departmentIds[departmentIndex]
      const levelIndex = (schoolIndex * 5 + i) % levelIds.length
      const levelId = levelIds[levelIndex]

      const studentProfile = {
        email: studentNames[i].email,
        displayName: studentNames[i].name,
        role: "student",
        schoolId: schoolId,
        departmentId: departmentId,
        courseIds: [], // Will be populated when courses are assigned
        matriculeNumber: generateMatriculeNumber("student", i),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }
      const userRef = doc(usersCol, studentUid)
      batch.set(userRef, studentProfile)
      studentUids.push(studentUid)
    }
    console.log(`Created ${studentNames.length} students.`)

    // 6. Create 10 Courses, assign teachers and students, and semesters
    const semesters: Semester[] = ["First", "Second"]
    for (let i = 0; i < 10; i++) {
      const courseName = `Course ${i + 1}`
      const schoolIndex = Math.floor(i / 2) % schoolIds.length // Distribute courses across schools
      const schoolId = schoolIds[schoolIndex]
      const schoolName = UNIVERSITY_SCHOOLS[schoolIndex].name
      
      const departmentIndex = (schoolIndex * 4 + i) % departmentIds.length
      const departmentId = departmentIds[departmentIndex]
      // Calculate the actual department name based on the school and department indices
      const departmentName = UNIVERSITY_SCHOOLS[schoolIndex].departments[departmentIndex % 4]
      
      const levelIndex = (schoolIndex * 5 + i) % levelIds.length
      const levelId = levelIds[levelIndex]
      const levelName = levelNames[levelIndex % levelNames.length]
      
      const teacherIndex = i % teacherUids.length
      const teacherId = teacherUids[teacherIndex]
      const teacherName = teacherNames[teacherIndex].name
      
      const assignedStudents = studentUids.slice(i, i + 3) // Assign 3 students per course (cyclically)
      const semester = semesters[i % semesters.length] // Assign semesters cyclically

      const newCourseRef = doc(coursesCol)
      batch.set(newCourseRef, {
        name: courseName,
        schoolId: schoolId,
        schoolName: schoolName,
        departmentId: departmentId,
        departmentName: departmentName,
        levelId: levelId,
        levelName: levelName,
        teacherId: teacherId,
        teacherName: teacherName,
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