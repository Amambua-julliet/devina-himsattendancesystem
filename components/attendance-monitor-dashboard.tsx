"use client"

import { useState, useEffect } from "react"
import {
  getAllCoursesForMonitor,
  getStudentsInCourseForMonitor,
  recordAttendanceMonitor,
  getCourseAttendanceRecordsMonitor,
} from "@/app/actions/monitor-actions"
import type { Course, UserProfile } from "@/types/user"
import { useAuth } from "@/hooks/use-auth" // Assuming you have a useAuth hook
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"

export default function AttendanceMonitorDashboard() {
  const { user } = useAuth() // Get current user from auth hook
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [students, setStudents] = useState<UserProfile[]>([])
  const [attendanceDate, setAttendanceDate] = useState<Date | undefined>(new Date())
  const [attendanceStatuses, setAttendanceStatuses] = useState<
    Record<string, "present" | "absent" | "late" | "excused">
  >({})
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    fetchCourses()
  }, [])

  useEffect(() => {
    if (selectedCourse) {
      fetchStudentsAndAttendance(selectedCourse, attendanceDate || new Date())
    } else {
      setStudents([])
      setAttendanceStatuses({})
    }
  }, [selectedCourse, attendanceDate])

  const fetchCourses = async () => {
    setLoading(true)
    try {
      const courseList = await getAllCoursesForMonitor()
      setCourses(courseList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch courses: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchStudentsAndAttendance = async (courseId: string, date: Date) => {
    setLoading(true)
    try {
      const studentList = await getStudentsInCourseForMonitor(courseId)
      setStudents(studentList)

      const records = await getCourseAttendanceRecordsMonitor(courseId)
      const dateString = format(date, "yyyy-MM-dd")
      const currentDayRecords = records.filter((record) => format(record.date, "yyyy-MM-dd") === dateString)

      const initialStatuses: Record<string, "present" | "absent" | "late" | "excused"> = {}
      studentList.forEach((student) => {
        const record = currentDayRecords.find((rec) => rec.studentId === student.uid)
        initialStatuses[student.uid] = record ? record.status : "absent" // Default to absent if no record
      })
      setAttendanceStatuses(initialStatuses)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch students or attendance: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleAttendanceChange = (studentId: string, status: "present" | "absent" | "late" | "excused") => {
    setAttendanceStatuses((prev) => ({
      ...prev,
      [studentId]: status,
    }))
  }

  const handleSubmitAttendance = async () => {
    if (!selectedCourse || !attendanceDate || !user?.uid) {
      toast({
        title: "Error",
        description: "Please select a course and date, and ensure you are logged in.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      for (const student of students) {
        const status = attendanceStatuses[student.uid] || "absent"
        await recordAttendanceMonitor(student.uid, selectedCourse, attendanceDate, status, user.uid)
      }
      toast({
        title: "Success",
        description: "Attendance recorded successfully.",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to record attendance: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Attendance Monitor Dashboard</h2>

      <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
        <div className="flex-1">
          <label htmlFor="course-select" className="sr-only">
            Select Course
          </label>
          <Select onValueChange={setSelectedCourse} value={selectedCourse || ""}>
            <SelectTrigger id="course-select" className="w-full md:w-[250px]">
              <SelectValue placeholder="Select a course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal md:w-[250px]",
                  !attendanceDate && "text-muted-foreground",
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {attendanceDate ? format(attendanceDate, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={attendanceDate} onSelect={setAttendanceDate} initialFocus />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {selectedCourse && students.length > 0 ? (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.uid}>
                  <TableCell>{student.displayName}</TableCell>
                  <TableCell>{student.email}</TableCell>
                  <TableCell>
                    <Select
                      onValueChange={(value: "present" | "absent" | "late" | "excused") =>
                        handleAttendanceChange(student.uid, value)
                      }
                      value={attendanceStatuses[student.uid] || "absent"}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="present">Present</SelectItem>
                        <SelectItem value="absent">Absent</SelectItem>
                        <SelectItem value="late">Late</SelectItem>
                        <SelectItem value="excused">Excused</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button onClick={handleSubmitAttendance} className="mt-4">
            Submit Attendance
          </Button>
        </>
      ) : (
        <p className="text-center text-muted-foreground">
          {selectedCourse
            ? "No students found for this course."
            : "Please select a course and date to record attendance."}
        </p>
      )}
    </div>
  )
}