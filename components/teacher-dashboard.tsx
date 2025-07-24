import { useState, useEffect } from "react"
import {
  getTeacherCourses,
  getStudentsInCourse,
  recordAttendance,
  getCourseAttendanceRecords,
} from "@/app/actions/teacher-actions"
import type { Course, UserProfile } from "@/types/user"
import { useAuth } from "@/hooks/use-auth"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"

export default function TeacherDashboard() {
  const { user, userProfile } = useAuth()
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [selectedCourseDetails, setSelectedCourseDetails] = useState<Course | null>(null)
  const [students, setStudents] = useState<UserProfile[]>([])
  const [attendanceDate, setAttendanceDate] = useState<Date | undefined>(new Date())
  const [attendanceStatuses, setAttendanceStatuses] = useState<
    Record<string, "present" | "absent" | "late" | "excused">
  >({})
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    if (user?.uid) {
      fetchCourses(user.uid)
    }
  }, [user])

  useEffect(() => {
    if (selectedCourse) {
      // Find the selected course details
      const course = courses.find(c => c.id === selectedCourse)
      setSelectedCourseDetails(course || null)
      
      // Fetch students for the selected course
      fetchStudentsAndAttendance(selectedCourse, attendanceDate || new Date())
    } else {
      setStudents([])
      setAttendanceStatuses({})
      setSelectedCourseDetails(null)
    }
  }, [selectedCourse, attendanceDate, courses])

  const fetchCourses = async (teacherId: string) => {
    setLoading(true)
    try {
      const courseList = await getTeacherCourses(teacherId)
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
      const studentList = await getStudentsInCourse(courseId)
      setStudents(studentList)

      const records = await getCourseAttendanceRecords(courseId)
      const dateString = format(date, "yyyy-MM-dd")
      const currentDayRecords = records.filter(
        (record) => format(record.date, "yyyy-MM-dd") === dateString
      )

      const initialStatuses: Record<string, "present" | "absent" | "late" | "excused"> = {}
      studentList.forEach((student) => {
        const record = currentDayRecords.find((rec) => rec.studentId === student.uid)
        initialStatuses[student.uid] = record ? record.status : "absent"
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

  const handleAttendanceChange = (
    studentId: string,
    status: "present" | "absent" | "late" | "excused"
  ) => {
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
        await recordAttendance(student.uid, selectedCourse, attendanceDate, status, user.uid)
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

  if (loading && !selectedCourse) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Dashboard</h2>
          <p className="text-gray-600">Please wait while we fetch your data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h2>
        <div className="text-sm text-gray-600">
          Welcome back, {userProfile?.displayName} ({userProfile?.email})
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Total Courses</h3>
          <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Total Students</h3>
          <p className="text-2xl font-bold text-gray-900">
            {courses.reduce((total, course) => total + (course.students?.length || 0), 0)}
          </p>
        </div>
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <h3 className="text-sm font-medium text-gray-500">Today's Date</h3>
          <p className="text-2xl font-bold text-gray-900">{format(new Date(), "MMM dd")}</p>
        </div>
      </div>

      {/* Attendance Selection */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="course-select" className="text-sm font-medium text-gray-700">
            Select Course
          </label>
          <select
            id="course-select"
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={selectedCourse || ""}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            <option value="">Select a course</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name} - {course.departmentId} ({course.students?.length || 0} students)
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">Attendance Date</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !attendanceDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {attendanceDate ? format(attendanceDate, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={attendanceDate}
                onSelect={setAttendanceDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Course Details Section */}
      {selectedCourseDetails && (
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <h3 className="text-lg font-semibold mb-2">Course Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p><span className="font-medium">Name:</span> {selectedCourseDetails.name}</p>
              <p><span className="font-medium">Department:</span> {selectedCourseDetails.departmentId}</p>
            </div>
            <div>
              <p><span className="font-medium">Semester:</span> {selectedCourseDetails.semester}</p>
              <p><span className="font-medium">Students Enrolled:</span> {selectedCourseDetails.students?.length || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Table */}
      {selectedCourse && students.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Attendance for {selectedCourseDetails?.name}
            </h3>
            <Button onClick={handleSubmitAttendance} disabled={loading} className="btn-primary">
              {loading ? "Recording..." : "Record Attendance"}
            </Button>
          </div>

          <div className="rounded-lg border bg-white">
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
                    <TableCell className="font-medium">{student.displayName}</TableCell>
                    <TableCell>{student.email}</TableCell>
                    <TableCell>
                      <select
                        className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        value={attendanceStatuses[student.uid] || "absent"}
                        onChange={(e) => 
                          handleAttendanceChange(
                            student.uid, 
                            e.target.value as "present" | "absent" | "late" | "excused"
                          )
                        }
                      >
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="late">Late</option>
                        <option value="excused">Excused</option>
                      </select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : selectedCourse ? (
        <div className="text-center py-8">
          <p className="text-gray-600">No students enrolled in this course.</p>
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-600">
            Please select a course to view students and record attendance.
          </p>
        </div>
      )}
    </div>
  )
}