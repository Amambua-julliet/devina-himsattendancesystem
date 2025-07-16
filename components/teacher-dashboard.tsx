"use client"

import { cn } from "@/lib/utils"

import { Label } from "@/components/ui/label"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { logoutUser, getCurrentUserProfile } from "@/lib/firebase-auth"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import {
  getTeacherCourses,
  getStudentsInCourse,
  recordStudentAttendance,
  getCourseAttendanceRecords,
} from "@/lib/firebase-teacher"
import type { AttendanceRecord, Course, UserProfile } from "@/types/user"
import { formatDateToYYYYMMDD } from "@/lib/attendance-utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"

export default function TeacherDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("record")
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([])
  const [selectedCourseId, setSelectedCourseId] = useState<string>("")
  const [studentsInSelectedCourse, setStudentsInSelectedCourse] = useState<UserProfile[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attendanceDate, setAttendanceDate] = useState<Date | undefined>(new Date())

  useEffect(() => {
    const fetchUserAndCourses = async () => {
      setLoading(true)
      setError(null)
      try {
        const user = await getCurrentUserProfile()
        if (user && user.role === "teacher") {
          setCurrentUser(user)
          const fetchedCourses = await getTeacherCourses(user.uid)
          setTeacherCourses(fetchedCourses)
          if (fetchedCourses.length > 0) {
            setSelectedCourseId(fetchedCourses[0].id)
          }
        } else {
          router.push("/login") // Redirect if not a teacher or not logged in
        }
      } catch (err: any) {
        setError(err.message || "Failed to fetch user or courses.")
        toast({
          title: "Error",
          description: err.message || "Failed to fetch user or courses.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    fetchUserAndCourses()
  }, [router, toast])

  useEffect(() => {
    const fetchCourseData = async () => {
      if (selectedCourseId) {
        setLoading(true)
        try {
          const fetchedStudents = await getStudentsInCourse(selectedCourseId)
          setStudentsInSelectedCourse(fetchedStudents)
          const fetchedRecords = await getCourseAttendanceRecords(selectedCourseId)
          setAttendanceRecords(fetchedRecords)
        } catch (err: any) {
          setError(err.message || "Failed to fetch course data.")
          toast({
            title: "Error",
            description: err.message || "Failed to fetch course data.",
            variant: "destructive",
          })
        } finally {
          setLoading(false)
        }
      }
    }
    fetchCourseData()
  }, [selectedCourseId, toast])

  const handleLogout = async () => {
    try {
      await logoutUser()
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      })
      router.push("/login")
    } catch (error: any) {
      toast({
        title: "Logout Failed",
        description: error.message || "An error occurred during logout.",
        variant: "destructive",
      })
    }
  }

  const handleRecordAttendance = async (studentId: string, status: "present" | "absent" | "late" | "excused") => {
    if (!currentUser || !selectedCourseId || !attendanceDate) {
      toast({
        title: "Error",
        description: "Please select a course and date.",
        variant: "destructive",
      })
      return
    }
    try {
      await recordStudentAttendance(studentId, selectedCourseId, attendanceDate, status, currentUser.uid)
      toast({
        title: "Success",
        description: `Attendance recorded for ${getStudentDisplayName(studentId)} as ${status}.`,
      })
      // Re-fetch records to update the table
      const updatedRecords = await getCourseAttendanceRecords(selectedCourseId)
      setAttendanceRecords(updatedRecords)
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to record attendance.",
        variant: "destructive",
      })
    }
  }

  const getStudentDisplayName = (uid: string) => {
    const student = studentsInSelectedCourse.find((s) => s.uid === uid)
    return student ? student.displayName : "Unknown Student"
  }

  const getAttendanceStatusForStudentOnDate = (studentId: string, date: Date) => {
    const record = attendanceRecords.find(
      (rec) => rec.studentId === studentId && formatDateToYYYYMMDD(rec.date) === formatDateToYYYYMMDD(date),
    )
    return record ? record.status : "N/A"
  }

  if (loading) {
    return <div className="text-center py-8">Loading dashboard...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 justify-between">
        <h1 className="text-xl font-semibold">Teacher Dashboard</h1>
        <Button onClick={handleLogout} variant="outline">
          Logout
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="record">Record Attendance</TabsTrigger>
            <TabsTrigger value="view">View Attendance</TabsTrigger>
          </TabsList>
          <TabsContent value="record" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Record Student Attendance</CardTitle>
                <CardDescription>Select a course and date to record attendance for your students.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="course-select">Select Course</Label>
                    <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                      <SelectTrigger id="course-select">
                        <SelectValue placeholder="Select a course" />
                      </SelectTrigger>
                      <SelectContent>
                        {teacherCourses.map((course) => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="date-picker">Select Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal",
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

                {selectedCourseId && attendanceDate && studentsInSelectedCourse.length > 0 ? (
                  <div className="rounded-md border mt-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Current Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {studentsInSelectedCourse.map((student) => (
                          <TableRow key={student.uid}>
                            <TableCell>{student.displayName}</TableCell>
                            <TableCell>{getAttendanceStatusForStudentOnDate(student.uid, attendanceDate)}</TableCell>
                            <TableCell className="flex gap-2">
                              <Button size="sm" onClick={() => handleRecordAttendance(student.uid, "present")}>
                                Present
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRecordAttendance(student.uid, "absent")}
                              >
                                Absent
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleRecordAttendance(student.uid, "late")}
                              >
                                Late
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleRecordAttendance(student.uid, "excused")}
                              >
                                Excused
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground mt-4">
                    {selectedCourseId
                      ? "No students found in this course."
                      : "Please select a course and date to record attendance."}
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="view" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>View Course Attendance</CardTitle>
                <CardDescription>View attendance records for your selected course.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="view-course-select">Select Course</Label>
                  <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                    <SelectTrigger id="view-course-select">
                      <SelectValue placeholder="Select a course" />
                    </SelectTrigger>
                    <SelectContent>
                      {teacherCourses.map((course) => (
                        <SelectItem key={course.id} value={course.id}>
                          {course.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedCourseId && attendanceRecords.length > 0 ? (
                  <div className="rounded-md border mt-4">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Recorded By</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {attendanceRecords.map((record) => (
                          <TableRow key={record.id}>
                            <TableCell>{getStudentDisplayName(record.studentId)}</TableCell>
                            <TableCell>{formatDateToYYYYMMDD(record.date)}</TableCell>
                            <TableCell>{record.status}</TableCell>
                            <TableCell>{getStudentDisplayName(record.recordedBy)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground mt-4">
                    {selectedCourseId
                      ? "No attendance records found for this course."
                      : "Please select a course to view attendance."}
                  </p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
