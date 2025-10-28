"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { collection, getDocs, addDoc, updateDoc, doc, deleteDoc } from "firebase/firestore"
import { db as firestore } from "@/lib/firebase-config"
import type { Course, UserProfile, Department, Semester, School, Level } from "@/types/user"

interface CourseFormData {
  name: string
  schoolId: string
  schoolName?: string
  departmentId: string
  departmentName?: string
  levelId: string
  levelName?: string
  teacherId: string
  teacherName?: string
  students: string[]
  semester: Semester
}

export default function CourseManagement() {
  const { toast } = useToast()
  const [courses, setCourses] = useState<Course[]>([])
  const [schools, setSchools] = useState<School[]>([])
  const [levels, setLevels] = useState<Level[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [teachers, setTeachers] = useState<UserProfile[]>([])
  const [students, setStudents] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [filteredDepartments, setFilteredDepartments] = useState<Department[]>([])
  const [filteredLevels, setFilteredLevels] = useState<Level[]>([])

  const [formData, setFormData] = useState<CourseFormData>({
    name: "",
    schoolId: "",
    schoolName: "",
    departmentId: "",
    departmentName: "",
    levelId: "",
    levelName: "",
    teacherId: "",
    teacherName: "",
    students: [],
    semester: "First Semester"
  })

  useEffect(() => {
    fetchData()
  }, [])

  // Initialize filtered departments and levels when data is loaded
  useEffect(() => {
    if (formData.schoolId && departments.length > 0 && levels.length > 0) {
      setFilteredDepartments(departments.filter(dept => dept.schoolId === formData.schoolId));
      setFilteredLevels(levels.filter(level => level.schoolId === formData.schoolId));
      
      console.log("Initial filtered levels:", levels.filter(level => level.schoolId === formData.schoolId));
    }
  }, [departments, levels, formData.schoolId]);

  const fetchData = async () => {
    try {
      console.log("Fetching data...");
      const coursesSnapshot = await getDocs(collection(firestore, "courses"))
      const coursesData = coursesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Course[]
      setCourses(coursesData)

      const schoolsSnapshot = await getDocs(collection(firestore, "schools"))
      const schoolsData = schoolsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as School[]
      setSchools(schoolsData)

      const levelsSnapshot = await getDocs(collection(firestore, "levels"))
      const levelsData = levelsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Level[]
      console.log("Fetched levels:", levelsData);
      setLevels(levelsData)

      const departmentsSnapshot = await getDocs(collection(firestore, "departments"))
      const departmentsData = departmentsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as Department[]
      setDepartments(departmentsData)

      const usersSnapshot = await getDocs(collection(firestore, "users"))
      const usersData = usersSnapshot.docs.map(doc => ({
        uid: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      })) as UserProfile[]

      setTeachers(usersData.filter(user => user.role === "teacher"))
      setStudents(usersData.filter(user => user.role === "student"))
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        title: "Error",
        description: "Failed to fetch data",
        variant: "destructive"
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const courseData = {
        ...formData,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      if (editingCourse) {
        await updateDoc(doc(firestore, "courses", editingCourse.id), courseData)
        toast({ title: "Success", description: "Course updated successfully" })
      } else {
        await addDoc(collection(firestore, "courses"), courseData)
        toast({ title: "Success", description: "Course created successfully" })
      }

      setFormData({
        name: "",
        schoolId: "",
        schoolName: "",
        departmentId: "",
        departmentName: "",
        levelId: "",
        levelName: "",
        teacherId: "",
        teacherName: "",
        students: [],
        semester: "First Semester"
      })
      setShowForm(false)
      setEditingCourse(null)
      fetchData()
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to save course", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (course: Course) => {
    setEditingCourse(course)
    setFormData({
      name: course.name,
      schoolId: course.schoolId,
      schoolName: course.schoolName || schools.find(s => s.id === course.schoolId)?.name || "",
      departmentId: course.departmentId,
      departmentName: course.departmentName || departments.find(d => d.id === course.departmentId)?.name || "",
      levelId: course.levelId,
      levelName: course.levelName || levels.find(l => l.id === course.levelId)?.name || "",
      teacherId: course.teacherId,
      teacherName: course.teacherName || teachers.find(t => t.uid === course.teacherId)?.displayName || "",
      students: course.students,
      semester: course.semester
    })
    
    // Filter departments and levels based on selected school
    if (course.schoolId) {
      setFilteredDepartments(departments.filter(dept => dept.schoolId === course.schoolId))
      setFilteredLevels(levels.filter(level => level.schoolId === course.schoolId))
    }
    
    setShowForm(true)
  }

  const handleDelete = async (courseId: string) => {
    if (confirm("Are you sure you want to delete this course?")) {
      try {
        await deleteDoc(doc(firestore, "courses", courseId))
        toast({ title: "Success", description: "Course deleted successfully" })
        fetchData()
      } catch (error: any) {
        toast({ title: "Error", description: error.message || "Failed to delete course", variant: "destructive" })
      }
    }
  }

  const toggleStudent = (studentId: string) => {
    setFormData(prev => ({
      ...prev,
      students: prev.students.includes(studentId)
        ? prev.students.filter(id => id !== studentId)
        : [...prev.students, studentId]
    }))
  }

  // Handle school change to filter departments and levels
  const handleSchoolChange = (schoolId: string) => {
    console.log("School changed to:", schoolId);
    console.log("All levels:", levels);
    
    setFormData(prev => ({
      ...prev,
      schoolId,
      departmentId: "", // Reset department when school changes
      levelId: ""       // Reset level when school changes
    }))
    
    const filteredDepts = departments.filter(dept => dept.schoolId === schoolId);
    const filteredLvls = levels.filter(level => level.schoolId === schoolId);
    
    console.log("Filtered departments:", filteredDepts);
    console.log("Filtered levels:", filteredLvls);
    
    setFilteredDepartments(filteredDepts);
    setFilteredLevels(filteredLvls);
  }

  const getTeacherEmail = (teacherId: string) => {
    const teacher = teachers.find(t => t.uid === teacherId)
    return teacher?.email || "Unknown"
  }

  const getSchoolName = (schoolId: string) => {
    const school = schools.find(s => s.id === schoolId)
    return school?.name || "Unknown"
  }

  const getDepartmentName = (departmentId: string) => {
    const department = departments.find(d => d.id === departmentId)
    return department?.name || "Unknown"
  }

  const getLevelName = (levelId: string) => {
    const level = levels.find(l => l.id === levelId)
    return level?.name || "Unknown"
  }

  const getStudentNames = (studentIds: string[]) => {
    return studentIds.map(id => students.find(s => s.uid === id)?.displayName || "Unknown")
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Course Management</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancel" : "Add New Course"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>{editingCourse ? "Edit Course" : "Add New Course"}</CardTitle>
            <CardDescription>{editingCourse ? "Update course information" : "Create a new course"}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Course Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter course name"
                  required
                />
              </div>

              <div>
                <Label htmlFor="school">School</Label>
                <select
                  id="school"
                  value={formData.schoolId}
                  onChange={(e) => handleSchoolChange(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  <option value="">Select school</option>
                  {schools.map(school => (
                    <option key={school.id} value={school.id}>{school.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="department">Department</Label>
                <select
                  id="department"
                  value={formData.departmentId}
                  onChange={(e) => {
                    const selectedDept = departments.find(d => d.id === e.target.value);
                    setFormData(prev => ({
                      ...prev,
                      departmentId: e.target.value,
                      departmentName: selectedDept?.name || ""
                    }));
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                  disabled={!formData.schoolId}
                >
                  <option value="">Select department</option>
                  {filteredDepartments.map(dept => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="level">Level</Label>
                <select
                  id="level"
                  value={formData.levelId}
                  onChange={(e) => {
                    const selectedLevel = levels.find(l => l.id === e.target.value);
                    setFormData(prev => ({
                      ...prev,
                      levelId: e.target.value,
                      levelName: selectedLevel?.name || ""
                    }));
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                  disabled={!formData.schoolId}
                >
                  <option value="">Select level</option>
                  {filteredLevels.length > 0 ? (
                    filteredLevels.map(level => (
                      <option key={level.id} value={level.id}>{level.name}</option>
                    ))
                  ) : (
                    <option value="" disabled>No levels available for this school</option>
                  )}
                </select>
                {formData.schoolId && filteredLevels.length === 0 && (
                  <p className="text-sm text-red-500 mt-1">
                    No levels found for this school. Please create levels in the Level Management tab first.
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="teacher">Teacher</Label>
                <select
                  id="teacher"
                  value={formData.teacherId}
                  onChange={(e) => {
                    const selectedTeacher = teachers.find(t => t.uid === e.target.value);
                    setFormData(prev => ({
                      ...prev,
                      teacherId: e.target.value,
                      teacherName: selectedTeacher?.displayName || ""
                    }));
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  <option value="">Select teacher</option>
                  {teachers.map(teacher => (
                    <option key={teacher.uid} value={teacher.uid}>
                      {teacher.displayName} ({teacher.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="semester">Semester</Label>
                <select
                  id="semester"
                  value={formData.semester}
                  onChange={(e) => setFormData(prev => ({ ...prev, semester: e.target.value as Semester }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  <option value="First Semester">First Semester</option>
                  <option value="Second Semester">Second Semester</option>
                </select>
              </div>

              <div>
                <Label>Students</Label>
                <div className="mt-2 space-y-2 max-h-40 overflow-y-auto border rounded-md p-2">
                  {students.map(student => (
                    <div key={student.uid} className="flex items-center space-x-2">
                      <Checkbox
                        id={student.uid}
                        checked={formData.students.includes(student.uid)}
                        onCheckedChange={() => toggleStudent(student.uid)}
                      />
                      <Label htmlFor={student.uid} className="text-sm">
                        {student.displayName} ({student.email})
                      </Label>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500 mt-1">Selected: {formData.students.length} students</p>
              </div>

              <div className="flex space-x-2">
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : (editingCourse ? "Update Course" : "Create Course")}
                </Button>
                <Button type="button" variant="outline" onClick={() => {
                  setShowForm(false)
                  setEditingCourse(null)
                  setFormData({
                    name: "",
                    schoolId: "",
                    schoolName: "",
                    departmentId: "",
                    departmentName: "",
                    levelId: "",
                    levelName: "",
                    teacherId: "",
                    teacherName: "",
                    students: [],
                    semester: "First Semester"
                  })
                }}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {courses.map(course => (
          <Card key={course.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{course.name}</CardTitle>
                  <CardDescription>
                    School: {getSchoolName(course.schoolId)} | Department: {getDepartmentName(course.departmentId)} | Level: {getLevelName(course.levelId)} | Semester: {course.semester}
                  </CardDescription>
                </div>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(course)}>Edit</Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(course.id)}>Delete</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div><strong>Teacher:</strong> {getTeacherEmail(course.teacherId)}</div>
                <div>
                  <strong>Students ({course.students.length}):</strong>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {getStudentNames(course.students).map((name, index) => (
                      <Badge key={index} variant="secondary">{name}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}