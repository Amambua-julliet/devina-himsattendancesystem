// components/admin/course-management.tsx
"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, PlusCircle, Trash2, Edit } from "lucide-react"
import {
  getAllCourses,
  addCourse,
  updateCourse,
  deleteCourse,
  getAllDepartments,
  getAllSchools,
  getAllUserProfiles,
} from "@/lib/firebase-firestore"
import type { Course, Department, School, UserProfile } from "@/types/user"
import { toast } from "@/components/ui/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function CourseManagement() {
  const [courses, setCourses] = useState<Course[]>([])
  const [schools, setSchools] = useState<School[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [teachers, setTeachers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)

  const [newCourseName, setNewCourseName] = useState("")
  const [newCourseCode, setNewCourseCode] = useState("")
  const [newCourseSchool, setNewCourseSchool] = useState("")
  const [newCourseDepartment, setNewCourseDepartment] = useState("")
  const [newCourseTeacher, setNewCourseTeacher] = useState("") // Teacher UID

  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    const [coursesResult, schoolsResult, departmentsResult, usersResult] = await Promise.all([
      getAllCourses(),
      getAllSchools(),
      getAllDepartments(),
      getAllUserProfiles(),
    ])

    if (coursesResult.success && coursesResult.data) {
      setCourses(coursesResult.data)
    } else {
      toast({
        title: "Error",
        description: coursesResult.error || "Failed to load courses.",
        variant: "destructive",
      })
    }

    if (schoolsResult.success && schoolsResult.data) {
      setSchools(schoolsResult.data)
    } else {
      toast({
        title: "Error",
        description: schoolsResult.error || "Failed to load schools.",
        variant: "destructive",
      })
    }

    if (departmentsResult.success && departmentsResult.data) {
      setDepartments(departmentsResult.data)
    } else {
      toast({
        title: "Error",
        description: departmentsResult.error || "Failed to load departments.",
        variant: "destructive",
      })
    }

    if (usersResult.success && usersResult.data) {
      setTeachers(usersResult.data.filter((user) => user.role === "teacher" && user.isApproved && user.isActive))
    } else {
      toast({
        title: "Error",
        description: usersResult.error || "Failed to load teachers.",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const getFilteredDepartments = (schoolName: string) => {
    return departments.filter((dept) => dept.schoolName === schoolName)
  }

  const handleAddCourse = async () => {
    if (!newCourseName.trim() || !newCourseCode.trim() || !newCourseSchool.trim() || !newCourseDepartment.trim()) {
      toast({
        title: "Input Required",
        description: "All fields are required.",
        variant: "destructive",
      })
      return
    }
    const result = await addCourse(
      newCourseName,
      newCourseCode,
      newCourseDepartment,
      newCourseSchool,
      newCourseTeacher || undefined,
    )
    if (result.success) {
      toast({
        title: "Success",
        description: "Course added successfully.",
      })
      setNewCourseName("")
      setNewCourseCode("")
      setNewCourseSchool("")
      setNewCourseDepartment("")
      setNewCourseTeacher("")
      setIsAddDialogOpen(false)
      fetchData()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to add course.",
        variant: "destructive",
      })
    }
  }

  const handleEditClick = (course: Course) => {
    setEditingCourse({ ...course }) // Create a copy to edit
    setIsEditDialogOpen(true)
  }

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (editingCourse) {
      setEditingCourse({ ...editingCourse, [e.target.id]: e.target.value })
    }
  }

  const handleEditSelectChange = (field: keyof Course, value: string) => {
    if (editingCourse) {
      setEditingCourse({ ...editingCourse, [field]: value })
      if (field === "schoolName") {
        setEditingCourse((prev) => ({ ...prev!, departmentName: "" })) // Reset department if school changes
      }
    }
  }

  const handleUpdateCourse = async () => {
    if (!editingCourse || !editingCourse.id) return

    const { id, ...dataToUpdate } = editingCourse
    const result = await updateCourse(id, dataToUpdate)

    if (result.success) {
      toast({
        title: "Success",
        description: "Course updated successfully.",
      })
      setIsEditDialogOpen(false)
      setEditingCourse(null)
      fetchData()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to update course.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteCourse = async (id: string) => {
    const result = await deleteCourse(id)
    if (result.success) {
      toast({
        title: "Success",
        description: "Course deleted successfully.",
      })
      fetchData()
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to delete course.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Course Management</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading courses...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-2xl font-bold">Course Management</CardTitle>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="h-8 gap-1">
              <PlusCircle className="h-3.5 w-3.5" />
              <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">Add Course</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Course</DialogTitle>
              <DialogDescription>Enter the details for the new course.</DialogDescription>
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
                <Label htmlFor="newCourseCode" className="text-right">
                  Code
                </Label>
                <Input
                  id="newCourseCode"
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCourseSchool" className="text-right">
                  School
                </Label>
                <Select value={newCourseSchool} onValueChange={setNewCourseSchool}>
                  <SelectTrigger id="newCourseSchool" className="col-span-3">
                    <SelectValue placeholder="Select school" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools.map((school) => (
                      <SelectItem key={school.id} value={school.name}>
                        {school.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCourseDepartment" className="text-right">
                  Department
                </Label>
                <Select
                  value={newCourseDepartment}
                  onValueChange={setNewCourseDepartment}
                  disabled={!newCourseSchool || getFilteredDepartments(newCourseSchool).length === 0}
                >
                  <SelectTrigger id="newCourseDepartment" className="col-span-3">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {getFilteredDepartments(newCourseSchool).map((dept) => (
                      <SelectItem key={dept.id} value={dept.name}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="newCourseTeacher" className="text-right">
                  Teacher (Optional)
                </Label>
                <Select value={newCourseTeacher} onValueChange={setNewCourseTeacher}>
                  <SelectTrigger id="newCourseTeacher" className="col-span-3">
                    <SelectValue placeholder="Assign teacher" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {teachers.map((teacher) => (
                      <SelectItem key={teacher.uid} value={teacher.uid}>
                        {teacher.firstName} {teacher.lastName} ({teacher.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleAddCourse}>Add Course</Button>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>School</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Teacher</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.map((course) => (
              <TableRow key={course.id}>
                <TableCell className="font-medium">{course.name}</TableCell>
                <TableCell>{course.code}</TableCell>
                <TableCell>{course.schoolName}</TableCell>
                <TableCell>{course.departmentName}</TableCell>
                <TableCell>
                  {course.teacherId
                    ? teachers.find((t) => t.uid === course.teacherId)?.firstName +
                      " " +
                      teachers.find((t) => t.uid === course.teacherId)?.lastName
                    : "N/A"}
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEditClick(course)}>
                        <Edit className="mr-2 h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the course and all related
                              data.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteCourse(course.id)}>
                              Continue
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Edit Course Dialog */}
        {editingCourse && (
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Edit Course</DialogTitle>
                <DialogDescription>Make changes to the course details here.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Name
                  </Label>
                  <Input id="name" value={editingCourse.name} onChange={handleEditChange} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="code" className="text-right">
                    Code
                  </Label>
                  <Input id="code" value={editingCourse.code} onChange={handleEditChange} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="schoolName" className="text-right">
                    School
                  </Label>
                  <Select
                    value={editingCourse.schoolName}
                    onValueChange={(val) => handleEditSelectChange("schoolName", val)}
                  >
                    <SelectTrigger id="schoolName" className="col-span-3">
                      <SelectValue placeholder="Select school" />
                    </SelectTrigger>
                    <SelectContent>
                      {schools.map((school) => (
                        <SelectItem key={school.id} value={school.name}>
                          {school.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="departmentName" className="text-right">
                    Department
                  </Label>
                  <Select
                    value={editingCourse.departmentName}
                    onValueChange={(val) => handleEditSelectChange("departmentName", val)}
                    disabled={
                      !editingCourse.schoolName || getFilteredDepartments(editingCourse.schoolName).length === 0
                    }
                  >
                    <SelectTrigger id="departmentName" className="col-span-3">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {getFilteredDepartments(editingCourse.schoolName).map((dept) => (
                        <SelectItem key={dept.id} value={dept.name}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="teacherId" className="text-right">
                    Teacher (Optional)
                  </Label>
                  <Select
                    value={editingCourse.teacherId || "none"}
                    onValueChange={(val) => handleEditSelectChange("teacherId", val)}
                  >
                    <SelectTrigger id="teacherId" className="col-span-3">
                      <SelectValue placeholder="Assign teacher" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {teachers.map((teacher) => (
                        <SelectItem key={teacher.uid} value={teacher.uid}>
                          {teacher.firstName} {teacher.lastName} ({teacher.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleUpdateCourse}>Save changes</Button>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  )
}
