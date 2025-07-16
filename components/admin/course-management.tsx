"use client"

import { useState, useEffect } from "react"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Course, Department, UserProfile } from "@/types/user"
import {
  addCourse,
  getAllCourses,
  updateCourse,
  deleteCourse,
  getAllDepartments,
  getAllUsers,
} from "@/lib/firebase-firestore"
import { useToast } from "@/hooks/use-toast"
import { PlusCircle, Trash2, Edit } from "lucide-react"

export function CourseManagement() {
  const [courses, setCourses] = useState<Course[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [teachers, setTeachers] = useState<UserProfile[]>([])
  const [students, setStudents] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [newCourseName, setNewCourseName] = useState("")
  const [newCourseDepartmentId, setNewCourseDepartmentId] = useState("")
  const [newCourseTeacherId, setNewCourseTeacherId] = useState("")
  const [newCourseStudents, setNewCourseStudents] = useState<string[]>([])
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [editCourseName, setEditCourseName] = useState("")
  const [editCourseDepartmentId, setEditCourseDepartmentId] = useState("")
  const [editCourseTeacherId, setEditCourseTeacherId] = useState("")
  const [editCourseStudents, setEditCourseStudents] = useState<string[]>([])
  const { toast } = useToast()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [fetchedCourses, fetchedDepartments, fetchedUsers] = await Promise.all([
        getAllCourses(),
        getAllDepartments(),
        getAllUsers(),
      ])
      setCourses(fetchedCourses)
      setDepartments(fetchedDepartments)
      setTeachers(fetchedUsers.filter((user) => user.role === "teacher"))
      setStudents(fetchedUsers.filter((user) => user.role === "student"))
    } catch (err: any) {
      setError(err.message || "Failed to fetch data.")
      toast({
        title: "Error",
        description: err.message || "Failed to fetch data.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAddCourse = async () => {
    if (!newCourseName || !newCourseDepartmentId || !newCourseTeacherId) {
      toast({
        title: "Error",
        description: "Course name, department, and teacher cannot be empty.",
        variant: "destructive",
      })
      return
    }
    try {
      await addCourse(newCourseName, newCourseDepartmentId, newCourseTeacherId, newCourseStudents)
      toast({
        title: "Success",
        description: "Course added successfully.",
      })
      setIsAddDialogOpen(false)
      setNewCourseName("")
      setNewCourseDepartmentId("")
      setNewCourseTeacherId("")
      setNewCourseStudents([])
      fetchData()
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to add course.",
        variant: "destructive",
      })
    }
  }

  const handleEditClick = (course: Course) => {
    setSelectedCourse(course)
    setEditCourseName(course.name)
    setEditCourseDepartmentId(course.departmentId)
    setEditCourseTeacherId(course.teacherId)
    setEditCourseStudents(course.students || [])
    setIsEditDialogOpen(true)
  }

  const handleSaveCourse = async () => {
    if (!selectedCourse || !editCourseName || !editCourseDepartmentId || !editCourseTeacherId) {
      toast({
        title: "Error",
        description: "Course name, department, and teacher cannot be empty.",
        variant: "destructive",
      })
      return
    }
    try {
      await updateCourse(selectedCourse.id, {
        name: editCourseName,
        departmentId: editCourseDepartmentId,
        teacherId: editCourseTeacherId,
        students: editCourseStudents,
      })
      toast({
        title: "Success",
        description: "Course updated successfully.",
      })
      setIsEditDialogOpen(false)
      fetchData()
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to update course.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteCourse = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
      try {
        await deleteCourse(id)
        toast({
          title: "Success",
          description: "Course deleted successfully.",
        })
        fetchData()
      } catch (err: any) {
        toast({
          title: "Error",
          description: err.message || "Failed to delete course.",
          variant: "destructive",
        })
      }
    }
  }

  const getDepartmentName = (departmentId: string) => {
    const department = departments.find((d) => d.id === departmentId)
    return department ? department.name : "N/A"
  }

  const getTeacherName = (teacherId: string) => {
    const teacher = teachers.find((t) => t.uid === teacherId)
    return teacher ? teacher.displayName : "N/A"
  }

  const getStudentNames = (studentUids: string[]) => {
    return studentUids
      .map((uid) => {
        const student = students.find((s) => s.uid === uid)
        return student ? student.displayName : "Unknown"
      })
      .join(", ")
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Course Management</h1>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Course
        </Button>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Teacher</TableHead>
              <TableHead>Students</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.map((course) => (
              <TableRow key={course.id}>
                <TableCell>{course.name}</TableCell>
                <TableCell>{getDepartmentName(course.departmentId)}</TableCell>
                <TableCell>{getTeacherName(course.teacherId)}</TableCell>
                <TableCell>{getStudentNames(course.students)}</TableCell>
                <TableCell className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEditClick(course)}>
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                  </Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDeleteCourse(course.id)}>
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add Course Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Course</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newCourseName" className="text-right">
                Name
              </Label>
              <Input
                id="newCourseName"
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newCourseDepartment" className="text-right">
                Department
              </Label>
              <Select value={newCourseDepartmentId} onValueChange={setNewCourseDepartmentId}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((department) => (
                    <SelectItem key={department.id} value={department.id}>
                      {department.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newCourseTeacher" className="text-right">
                Teacher
              </Label>
              <Select value={newCourseTeacherId} onValueChange={setNewCourseTeacherId}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a teacher" />
                </SelectTrigger>
                <SelectContent>
                  {teachers.map((teacher) => (
                    <SelectItem key={teacher.uid} value={teacher.uid}>
                      {teacher.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="newCourseStudents" className="text-right">
                Students
              </Label>
              {/* This Select component does not support multiple selection directly.
                  For multiple selection, you would typically use a multi-select component
                  or a custom implementation with checkboxes.
                  For now, it will only allow selecting one student. */}
              <Select
                value={newCourseStudents[0] || ""} // Display the first selected student
                onValueChange={(value) => setNewCourseStudents(value ? [value] : [])}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select students" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student.uid} value={student.uid}>
                      {student.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCourse}>Add Course</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Course Dialog */}
      {selectedCourse && (
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit Course</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editCourseName" className="text-right">
                  Name
                </Label>
                <Input
                  id="editCourseName"
                  value={editCourseName}
                  onChange={(e) => setEditCourseName(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editCourseDepartment" className="text-right">
                  Department
                </Label>
                <Select value={editCourseDepartmentId} onValueChange={setEditCourseDepartmentId}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((department) => (
                      <SelectItem key={department.id} value={department.id}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editCourseTeacher" className="text-right">
                  Teacher
                </Label>
                <Select value={editCourseTeacherId} onValueChange={setEditCourseTeacherId}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.uid} value={teacher.uid}>
                        {teacher.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="editCourseStudents" className="text-right">
                  Students
                </Label>
                {/* This Select component does not support multiple selection directly.
                    For multiple selection, you would typically use a multi-select component
                    or a custom implementation with checkboxes.
                    For now, it will only allow selecting one student. */}
                <Select
                  value={editCourseStudents[0] || ""}
                  onValueChange={(value) => setEditCourseStudents(value ? [value] : [])}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select students" />
                  </SelectTrigger>
                  <SelectContent>
                    {students.map((student) => (
                      <SelectItem key={student.uid} value={student.uid}>
                        {student.displayName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveCourse}>Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
