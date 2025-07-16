// components/teacher-dashboard.tsx
"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import {
  getTeacherCourses,
  getCourseClasses,
  getStudentsInClass,
  recordBulkAttendance,
  addStudentToClass,
  removeStudentFromClass,
  getAttendanceForClassOnDate,
} from "@/lib/firebase-teacher"
import { getAllUserProfiles } from "@/lib/firebase-firestore" // To get all students
import type { UserProfile, Course, Class, AttendanceRecord } from "@/types/user"
import { toast } from "@/components/ui/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

interface TeacherDashboardProps {
  user: UserProfile
}

export default function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [courses, setCourses] = useState<Course[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [allStudents, setAllStudents] = useState<UserProfile[]>([]) // All students in the system
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null)
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [studentsInSelectedClass, setStudentsInSelectedClass] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [attendanceStatuses, setAttendanceStatuses] = useState<{
    [key: string]: "present" | "absent" | "late" | "excused"
  }>({})
  const [isAddStudentDialogOpen, setIsAddStudentDialogOpen] = useState(false)
  const [selectedStudentToAdd, setSelectedStudentToAdd] = useState<string>("")

  useEffect(() => {
    fetchTeacherData()
  }, [user.uid])

  useEffect(() => {
    if (selectedCourseId) {
      fetchClassesForCourse(selectedCourseId)
    } else {
      setClasses([])
      setSelectedClassId(null)
    }
  }, [selectedCourseId])

  useEffect(() => {
    if (selectedClassId && selectedDate) {
      fetchAttendanceAndStudents(selectedClassId, selectedDate)
    } else {
      setAttendanceRecords([])
      setStudentsInSelectedClass([])
      setAttendanceStatuses({})
    }
  }, [selectedClassId, selectedDate])

  const fetchTeacherData = async () => {
    setLoading(true)
    const coursesResult = await getTeacherCourses(user.uid)
    const allStudentsResult = await getAllUserProfiles() // Fetch all user profiles

    if (coursesResult.success && coursesResult.data) {
      setCourses(coursesResult.data)
      if (coursesResult.data.length > 0) {
        setSelectedCourseId(coursesResult.data[0].id)
      }
    } else {
      toast({
        title: "Error",
        description: coursesResult.error || "Failed to load your courses.",
        variant: "destructive",
      })
    }

    if (allStudentsResult.success && allStudentsResult.data) {
      setAllStudents(allStudentsResult.data.filter((u) => u.role === "student"))
    } else {
      toast({
        title: "Error",
        description: allStudentsResult.error || "Failed to load all students.",
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  const fetchClassesForCourse = async (courseId: string) => {
    setLoading(true)
    const result = await getCourseClasses(courseId)
    if (result.success && result.data) {
      setClasses(result.data)
      if (result.data.length > 0) {
        setSelectedClassId(result.data[0].id)
      } else {
        setSelectedClassId(null)
      }
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to load classes for this course.",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const fetchAttendanceAndStudents = async (classId: string, date: Date) => {
    setLoading(true)
    const studentsResult = await getStudentsInClass(classId)
    const attendanceResult = await getAttendanceForClassOnDate(classId, date)

    if (studentsResult.success && studentsResult.data) {
      setStudentsInSelectedClass(studentsResult.data)
      const initialStatuses: { [key: string]: "present" | "absent" | "late" | "excused" } = {}
      studentsResult.data.forEach((student) => {
        initialStatuses[student.uid] = "absent" // Default to absent
      })
      setAttendanceStatuses(initialStatuses)
    } else {
      toast({
        title: "Error",
        description: studentsResult.error || "Failed to load students for the class.",
        variant: "destructive",
      })
      setStudentsInSelectedClass([])
    }

    if (attendanceResult.success && attendanceResult.data) {
      setAttendanceRecords(attendanceResult.data)
      const currentStatuses: { [key: string]: "present" | "absent" | "late" | "excused" } = {}
      attendanceResult.data.forEach((record) => {
        currentStatuses[record.studentId] = record.status
      })
      setAttendanceStatuses((prev) => ({ ...prev, ...currentStatuses }))
    } else {
      toast({
        title: "Error",
        description: attendanceResult.error || "Failed to load attendance records.",
        variant: "destructive",
      })
      setAttendanceRecords([])
    }
    setLoading(false)
  }

  const handleAttendanceChange = (studentUid: string, status: "present" | "absent" | "late" | "excused") => {
    setAttendanceStatuses((prev) => ({ ...prev, [studentUid]: status }))
  }

  const handleSubmitAttendance = async () => {
    if (!selectedClassId || !selectedDate) {
      toast({ title: "Error", description: "Please select a class and date.", variant: "destructive" })
      return
    }

    setLoading(true)
    const recordsToSubmit = studentsInSelectedClass.map((student) => ({
      studentId: student.uid,
      status: attendanceStatuses[student.uid] || "absent",
    }))

    const result = await recordBulkAttendance(selectedClassId, selectedDate, recordsToSubmit, user.uid)
    setLoading(false)

    if (result.success) {
      toast({ title: "Success", description: "Attendance recorded successfully." })
      fetchAttendanceAndStudents(selectedClassId, selectedDate) // Re-fetch to show updated state
    } else {
      toast({ title: "Error", description: result.error || "Failed to record attendance.", variant: "destructive" })
    }
  }

  const handleAddStudentToClass = async () => {
    if (!selectedClassId || !selectedStudentToAdd) {
      toast({ title: "Error", description: "Please select a class and a student.", variant: "destructive" })
      return
    }

    const result = await addStudentToClass(selectedClassId, selectedStudentToAdd)
    if (result.success) {
      toast({ title: "Success", description: "Student added to class successfully." })
      setIsAddStudentDialogOpen(false)
      setSelectedStudentToAdd("")
      fetchAttendanceAndStudents(selectedClassId, selectedDate!) // Re-fetch students for the class
    } else {
      toast({ title: "Error", description: result.error || "Failed to add student to class.", variant: "destructive" })
    }
  }

  const handleRemoveStudentFromClass = async (studentUid: string) => {
    if (!selectedClassId) return

    const result = await removeStudentFromClass(selectedClassId, studentUid)
    if (result.success) {
      toast({ title: "Success", description: "Student removed from class." })
      fetchAttendanceAndStudents(selectedClassId, selectedDate!) // Re-fetch students for the class
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to remove student from class.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Teacher Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading data...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-3xl font-bold mb-6">Teacher Dashboard</h2>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Record Attendance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <label htmlFor="course-select" className="block text-sm font-medium text-gray-700">
                Select Course
              </label>
              <Select value={selectedCourseId || ""} onValueChange={setSelectedCourseId}>
                <SelectTrigger id="course-select">
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name} ({course.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="class-select" className="block text-sm font-medium text-gray-700">
                Select Class
              </label>
              <Select
                value={selectedClassId || ""}
                onValueChange={setSelectedClassId}
                disabled={!selectedCourseId || classes.length === 0}
              >
                <SelectTrigger id="class-select">
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="date-select" className="block text-sm font-medium text-gray-700">
                Select Date
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={`w-full justify-start text-left font-normal ${!selectedDate && "text-muted-foreground"}`}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {selectedClassId && selectedDate && (
            <div className="mt-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">
                  Attendance for {classes.find((c) => c.id === selectedClassId)?.name} on {format(selectedDate, "PPP")}
                </h3>
                <Dialog open={isAddStudentDialogOpen} onOpenChange={setIsAddStudentDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      Add Student to Class
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Student to Class</DialogTitle>
                      <DialogDescription>Select a student to add to this class.</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="student-to-add">Student</Label>
                        <Select value={selectedStudentToAdd} onValueChange={setSelectedStudentToAdd}>
                          <SelectTrigger id="student-to-add">
                            <SelectValue placeholder="Select a student" />
                          </SelectTrigger>
                          <SelectContent>
                            {allStudents
                              .filter((s) => !studentsInSelectedClass.some((sis) => sis.uid === s.uid))
                              .map((student) => (
                                <SelectItem key={student.uid} value={student.uid}>
                                  {student.firstName} {student.lastName} ({student.matriculeNumber})
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button onClick={handleAddStudentToClass} disabled={!selectedStudentToAdd}>
                      Add Student
                    </Button>
                  </DialogContent>
                </Dialog>
              </div>

              {studentsInSelectedClass.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Matricule Number</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentsInSelectedClass.map((student) => (
                      <TableRow key={student.uid}>
                        <TableCell>
                          {student.firstName} {student.lastName}
                        </TableCell>
                        <TableCell>{student.matriculeNumber || "N/A"}</TableCell>
                        <TableCell>
                          <Select
                            value={attendanceStatuses[student.uid] || "absent"}
                            onValueChange={(value: "present" | "absent" | "late" | "excused") =>
                              handleAttendanceChange(student.uid, value)
                            }
                          >
                            <SelectTrigger className="w-[120px]">
                              <SelectValue placeholder="Select Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="present">Present</SelectItem>
                              <SelectItem value="absent">Absent</SelectItem>
                              <SelectItem value="late">Late</SelectItem>
                              <SelectItem value="excused">Excused</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemoveStudentFromClass(student.uid)}
                          >
                            Remove
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p>No students found for this class. Add students using the button above.</p>
              )}
              <Button onClick={handleSubmitAttendance} className="mt-4" disabled={studentsInSelectedClass.length === 0}>
                Submit Attendance
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
