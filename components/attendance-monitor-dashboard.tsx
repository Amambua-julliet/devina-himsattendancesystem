"use client"

import { useState, useEffect } from "react"
import {
  getAllCoursesForMonitor,
  getStudentsInCourseForMonitor,
  recordAttendanceMonitor,
  getCourseAttendanceRecordsMonitor,
  getTeacherAttendanceRecordsMonitor,
  getAllTeachersForMonitor,
} from "@/app/actions/monitor-actions"
import type { Course, UserProfile, AttendanceRecord } from "@/types/user"
import { useAuth } from "@/hooks/use-auth"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { CalendarIcon, AlertTriangle, Flag, Eye, TrendingDown, Users, BarChart3, Shield, CheckCircle, XCircle, Eye as EyeIcon, TrendingUp, FileText, Lock, Unlock, RefreshCw } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

export default function AttendanceMonitorDashboard() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [selectedCourseDetails, setSelectedCourseDetails] = useState<Course | null>(null)
  const [students, setStudents] = useState<UserProfile[]>([])
  const [attendanceDate, setAttendanceDate] = useState<Date | undefined>(new Date())
  const [attendanceStatuses, setAttendanceStatuses] = useState<
    Record<string, "present" | "absent" | "late" | "excused">
  >({})
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [teacherAttendanceRecord, setTeacherAttendanceRecord] = useState<any>(null)
  const [teacherDetails, setTeacherDetails] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("review")
  const [reportDialogOpen, setReportDialogOpen] = useState(false)
  const [selectedRecordForReport, setSelectedRecordForReport] = useState<AttendanceRecord | null>(null)
  const [reportType, setReportType] = useState<"fraud" | "mistake" | "violation" | "other">("mistake")
  const [reportMessage, setReportMessage] = useState("")
  const { toast } = useToast()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [attendanceLock, setAttendanceLock] = useState(false)
  const [lockReason, setLockReason] = useState("")
  const [lockDialogOpen, setLockDialogOpen] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    fetchCourses()
  }, [])

  useEffect(() => {
    if (selectedCourse) {
      // Find the selected course details
      const course = courses.find(c => c.id === selectedCourse)
      setSelectedCourseDetails(course || null)

      fetchStudentsAndAttendance(selectedCourse, attendanceDate || new Date())
    } else {
      setStudents([])
      setAttendanceStatuses({})
      setSelectedCourseDetails(null)
    }
  }, [selectedCourse, attendanceDate, courses])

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

      const records = await getCourseAttendanceRecordsMonitor(courseId, date)
      setAttendanceRecords(records)

      // Fetch teacher attendance for the selected course and date
      const teacherRecords = await getTeacherAttendanceRecordsMonitor(date)
      // Find the teacher for this course
      const course = courses.find(c => c.id === courseId)
      if (course && course.teacherId) {
        const teacherRecord = teacherRecords.find(r => r.teacherId === course.teacherId)
        setTeacherAttendanceRecord(teacherRecord || null)

        // Fetch teacher details
        const allTeachers = await getAllTeachersForMonitor()
        const teacher = allTeachers.find(t => t.uid === course.teacherId)
        setTeacherDetails(teacher || null)
      }

      const initialStatuses: Record<string, "present" | "absent" | "late" | "excused"> = {}
      studentList.forEach((student) => {
        const record = records.find((rec) => rec.studentId === student.uid)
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

  const handleReportIssue = async () => {
    if (!selectedRecordForReport || !reportMessage.trim()) {
      toast({
        title: "Error",
        description: "Please provide all required information.",
        variant: "destructive",
      })
      return
    }

    // Here you would typically send the report to the system
    toast({
      title: "Report Submitted",
      description: `Your ${reportType} report has been submitted for review.`,
    })

    setReportDialogOpen(false)
    setReportMessage("")
    setSelectedRecordForReport(null)
  }

  // Analyze attendance patterns for potential issues
  const analyzeAttendancePatterns = () => {
    const issues: Array<{
      type: "suspicious" | "pattern" | "violation"
      student: UserProfile
      description: string
      severity: "low" | "medium" | "high"
    }> = []

    students.forEach(student => {
      const studentRecords = attendanceRecords.filter(record => record.studentId === student.uid)

      // Check for suspicious patterns
      const recentRecords = studentRecords.slice(-10) // Last 10 records
      const absentCount = recentRecords.filter(r => r.status === "absent").length
      const lateCount = recentRecords.filter(r => r.status === "late").length

      // High absence rate
      if (recentRecords.length >= 5 && (absentCount / recentRecords.length) > 0.4) {
        issues.push({
          type: "pattern",
          student,
          description: `High absence rate: ${absentCount}/${recentRecords.length} recent classes`,
          severity: "high"
        })
      }

      // Frequent lateness
      if (recentRecords.length >= 5 && (lateCount / recentRecords.length) > 0.3) {
        issues.push({
          type: "pattern",
          student,
          description: `Frequent lateness: ${lateCount}/${recentRecords.length} recent classes`,
          severity: "medium"
        })
      }

      // Check for potential proxy attendance (same status patterns)
      // This would require more complex analysis in a real implementation
    })

    return issues
  }

  const attendanceIssues = analyzeAttendancePatterns()

  // Chart data preparation
  const attendanceStats = [
    { status: "Present", count: Object.values(attendanceStatuses).filter(s => s === "present").length, fill: "hsl(var(--chart-1))" },
    { status: "Absent", count: Object.values(attendanceStatuses).filter(s => s === "absent").length, fill: "hsl(var(--chart-2))" },
    { status: "Late", count: Object.values(attendanceStatuses).filter(s => s === "late").length, fill: "hsl(var(--chart-3))" },
    { status: "Excused", count: Object.values(attendanceStatuses).filter(s => s === "excused").length, fill: "hsl(var(--chart-4))" },
  ]

  const statusChartConfig: ChartConfig = {
    count: { label: "Count" },
    present: { label: "Present", color: "hsl(var(--chart-1))" },
    absent: { label: "Absent", color: "hsl(var(--chart-2))" },
    late: { label: "Late", color: "hsl(var(--chart-3))" },
    excused: { label: "Excused", color: "hsl(var(--chart-4))" },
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

  const handleLockAttendance = async () => {
    if (!lockReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for locking attendance.",
        variant: "destructive",
      })
      return
    }

    try {
      // Here you would typically call an API to lock attendance for the selected course
      // This would prevent class delegates and teachers from taking attendance
      setAttendanceLock(true)
      toast({
        title: "Attendance Locked",
        description: `Attendance has been locked for this course. Reason: ${lockReason}`,
      })
      setLockDialogOpen(false)
      setLockReason("")
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to lock attendance: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const handleUnlockAttendance = async () => {
    try {
      // Here you would typically call an API to unlock attendance for the selected course
      setAttendanceLock(false)
      toast({
        title: "Attendance Unlocked",
        description: "Attendance has been unlocked for this course.",
      })
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to unlock attendance: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Modern Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-white/20 shadow-lg">
        <div className="flex h-16 items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Attendance Monitor
              </h1>
              <p className="text-xs text-muted-foreground">
                {currentTime.toLocaleDateString()} • {currentTime.toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Avatar className="h-8 w-8 ring-2 ring-blue-100">
              <AvatarImage src={user?.photoURL || ""} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs">
                {user?.displayName?.charAt(0)?.toUpperCase() || "M"}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm font-medium">{user?.displayName || "Monitor"}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Welcome back, {user?.displayName?.split(' ')[0] || 'Monitor'}! 👋</h2>
                  <p className="text-blue-100 text-lg mb-4">
                    Review attendance records and ensure compliance with school policies.
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">{courses.length}</div>
                      <div className="text-sm text-blue-100">Courses Available</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">{students.length}</div>
                      <div className="text-sm text-blue-100">Students in Course</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">{attendanceIssues.length}</div>
                      <div className="text-sm text-blue-100">Issues Detected</div>
                    </div>
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-4">
                  <div className="text-center">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold ${
                      attendanceIssues.length === 0 ? 'bg-green-500' :
                      attendanceIssues.length < 3 ? 'bg-yellow-500' : 'bg-red-500'
                    } text-white shadow-lg`}>
                      {attendanceIssues.length === 0 ? '✅' :
                       attendanceIssues.length < 3 ? '⚠️' : '🚨'}
                    </div>
                    <p className="text-sm text-blue-100 mt-2">
                      {attendanceIssues.length === 0 ? 'All Clear!' :
                       attendanceIssues.length < 3 ? 'Some Issues' : 'High Alert!'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-700">Total Students</CardTitle>
                <Users className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-800">
                  {students.length}
                </div>
                <p className="text-xs text-green-600">
                  In selected course
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-700">Present Today</CardTitle>
                <CheckCircle className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-800">
                  {Object.values(attendanceStatuses).filter(s => s === "present").length}
                </div>
                <p className="text-xs text-blue-600">
                  Attendance rate: {students.length > 0 ? Math.round((Object.values(attendanceStatuses).filter(s => s === "present").length / students.length) * 100) : 0}%
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-yellow-50 border-orange-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-orange-700">Issues Detected</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-800">{attendanceIssues.length}</div>
                <p className="text-xs text-orange-600">
                  Potential problems
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-purple-700">Reports Filed</CardTitle>
                <Flag className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-800">0</div>
                <p className="text-xs text-purple-600">
                  This session
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-white/50 backdrop-blur-sm">
          <TabsTrigger value="take-attendance">Take Attendance</TabsTrigger>
          <TabsTrigger value="review">Review Attendance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics & Issues</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="take-attendance" className="space-y-4">
          {/* Course Selection */}
          <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <label htmlFor="course-select" className="sr-only">
                Select Course
              </label>
              <Select onValueChange={setSelectedCourse} value={selectedCourse || ""}>
                <SelectTrigger id="course-select" className="w-full md:w-[250px]">
                  <SelectValue placeholder="Select a course to take attendance" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name} - {course.departmentName || course.departmentId || "Unknown Department"}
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
                    {attendanceDate ? new Date(attendanceDate).toLocaleDateString() : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={attendanceDate} onSelect={setAttendanceDate} />
                </PopoverContent>
              </Popover>
            </div>
            <div className="flex gap-2">
              {attendanceLock ? (
                <Button
                  onClick={handleUnlockAttendance}
                  variant="outline"
                  className="gap-2 bg-green-50 border-green-200 hover:bg-green-100"
                >
                  <Unlock className="h-4 w-4" />
                  Unlock Attendance
                </Button>
              ) : (
                <Dialog open={lockDialogOpen} onOpenChange={setLockDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="gap-2 bg-red-50 border-red-200 hover:bg-red-100">
                      <Lock className="h-4 w-4" />
                      Lock Attendance
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Lock Attendance for Course</DialogTitle>
                      <DialogDescription>
                        This will prevent class delegates and teachers from taking attendance for this course.
                        Only you (the monitor) will be able to record attendance.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="lock-reason">Reason for locking</Label>
                        <Textarea
                          id="lock-reason"
                          value={lockReason}
                          onChange={(e) => setLockReason(e.target.value)}
                          placeholder="Enter reason for locking attendance..."
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setLockDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleLockAttendance}>
                          Lock Attendance
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {attendanceLock && (
            <Alert className="mb-4 border-red-200 bg-red-50">
              <Lock className="h-4 w-4" />
              <AlertDescription>
                <strong>Attendance Locked:</strong> Class delegates and teachers cannot take attendance for this course.
                Reason: {lockReason}
              </AlertDescription>
            </Alert>
          )}

          {/* Teacher Attendance Section */}
          {selectedCourseDetails && teacherDetails && (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCog className="h-5 w-5" />
                  Record Teacher Attendance
                </CardTitle>
                <CardDescription>
                  Record attendance for the course teacher
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={teacherDetails.photoURL || ""} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm">
                        {teacherDetails.displayName?.charAt(0)?.toUpperCase() || "T"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{teacherDetails.displayName}</p>
                      <p className="text-sm text-muted-foreground">{teacherDetails.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={teacherAttendanceStatus}
                      onChange={(e) => setTeacherAttendanceStatus(e.target.value as "present" | "absent" | "late")}
                      className="w-[120px] p-2 border border-gray-300 rounded-md"
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                    </select>
                    <Button
                      onClick={async () => {
                        if (!selectedCourseDetails || !attendanceDate || !user?.uid || !teacherDetails) {
                          toast({
                            title: "Error",
                            description: "Missing required information.",
                            variant: "destructive",
                          })
                          return
                        }

                        try {
                          await updateTeacherAttendanceStatus(
                            teacherDetails.uid,
                            attendanceDate,
                            teacherAttendanceStatus,
                            user.uid
                          )
                          toast({
                            title: "Success",
                            description: "Teacher attendance recorded successfully.",
                          })
                          // Refresh teacher attendance data
                          fetchStudentsAndAttendance(selectedCourse, attendanceDate)
                        } catch (error: any) {
                          toast({
                            title: "Error",
                            description: `Failed to record teacher attendance: ${error.message}`,
                            variant: "destructive",
                          })
                        }
                      }}
                      disabled={attendanceLock}
                      className="gap-2"
                    >
                      <UserCheck className="h-4 w-4" />
                      Record
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Student Attendance Section */}
          {selectedCourse && students.length > 0 ? (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Record Student Attendance
                </CardTitle>
                <CardDescription>
                  Take direct control of student attendance recording for this course
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Alert>
                    <Shield className="h-4 w-4" />
                    <AlertDescription>
                      As an attendance monitor, you can override and take direct control of attendance recording.
                      This will ensure accurate attendance data.
                    </AlertDescription>
                  </Alert>

                  <div className="flex gap-2 mb-4">
                    <Button
                      onClick={handleSubmitAttendance}
                      disabled={loading || attendanceLock}
                      className="gap-2"
                    >
                      <CheckCircle className="h-4 w-4" />
                      {loading ? "Recording..." : "Record Student Attendance"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        // Refresh data
                        if (selectedCourse && attendanceDate) {
                          fetchStudentsAndAttendance(selectedCourse, attendanceDate)
                        }
                      }}
                      className="gap-2"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Refresh Data
                    </Button>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Current Status</TableHead>
                        <TableHead>Change Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => {
                        const currentRecord = attendanceRecords.find(r => r.studentId === student.uid)
                        return (
                          <TableRow key={student.uid}>
                            <TableCell>{student.displayName}</TableCell>
                            <TableCell>{student.email}</TableCell>
                            <TableCell>
                              <Badge variant={
                                currentRecord?.status === "present" ? "default" :
                                currentRecord?.status === "absent" ? "destructive" :
                                currentRecord?.status === "late" ? "secondary" : "outline"
                              }>
                                {currentRecord?.status || "Not Recorded"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <select
                                value={attendanceStatuses[student.uid] || "absent"}
                                onChange={(e) => handleAttendanceChange(student.uid, e.target.value as "present" | "absent" | "late" | "excused")}
                                className="w-[120px] p-2 border border-gray-300 rounded-md"
                                disabled={attendanceLock}
                              >
                                <option value="present">Present</option>
                                <option value="absent">Absent</option>
                                <option value="late">Late</option>
                                <option value="excused">Excused</option>
                              </select>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ) : selectedCourse ? (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardContent className="p-8">
                <p className="text-center text-muted-foreground">
                  No students found for this course.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardContent className="p-8">
                <p className="text-center text-muted-foreground">
                  Please select a course and date to take attendance.
                </p>
              </CardContent>
            </Card>
          )}
          {selectedCourseDetails && (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader>
                <CardTitle>Course Details</CardTitle>
                <CardDescription>Current course under review</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p><span className="font-medium">Name:</span> {selectedCourseDetails.name}</p>
                    <p><span className="font-medium">School:</span> {selectedCourseDetails.schoolName || selectedCourseDetails.schoolId || "Unknown School"}</p>
                    <p><span className="font-medium">Department:</span> {selectedCourseDetails.departmentName || selectedCourseDetails.departmentId || "Unknown Department"}</p>
                  </div>
                  <div>
                    <p><span className="font-medium">Level:</span> {selectedCourseDetails.levelName || selectedCourseDetails.levelId || "Unknown Level"}</p>
                    <p><span className="font-medium">Semester:</span> {selectedCourseDetails.semester}</p>
                    <p><span className="font-medium">Students:</span> {students.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {selectedCourseDetails && (teacherDetails || teacherAttendanceRecord) && (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Teacher Information
                </CardTitle>
                <CardDescription>Teacher details and attendance status for this course</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={teacherDetails?.photoURL || ""} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm">
                        {teacherDetails?.displayName?.charAt(0)?.toUpperCase() || selectedCourseDetails.teacherName?.charAt(0)?.toUpperCase() || "T"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{teacherDetails?.displayName || selectedCourseDetails.teacherName || "Teacher"}</p>
                      <p className="text-sm text-muted-foreground">{teacherDetails?.email || "No email available"}</p>
                      {teacherAttendanceRecord && (
                        <p className="text-xs text-muted-foreground">
                          Recorded on {new Date(teacherAttendanceRecord.createdAt).toLocaleDateString()} at {new Date(teacherAttendanceRecord.createdAt).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </div>
                  {teacherAttendanceRecord ? (
                    <Badge variant={
                      teacherAttendanceRecord.status === "present" ? "default" :
                      teacherAttendanceRecord.status === "absent" ? "destructive" :
                      teacherAttendanceRecord.status === "late" ? "secondary" : "outline"
                    }>
                      {teacherAttendanceRecord.status}
                    </Badge>
                  ) : (
                    <Badge variant="outline">No Record</Badge>
                  )}
                </div>
                {teacherAttendanceRecord && teacherAttendanceRecord.notes && (
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <p className="text-sm"><span className="font-medium">Notes:</span> {teacherAttendanceRecord.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {selectedCourseDetails && !teacherDetails && !teacherAttendanceRecord && (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardContent className="p-8">
                <div className="text-center text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No teacher information or attendance record found for this course.</p>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="mb-4 flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <label htmlFor="course-select" className="sr-only">
                Select Course
              </label>
              <Select onValueChange={setSelectedCourse} value={selectedCourse || ""}>
                <SelectTrigger id="course-select" className="w-full md:w-[250px]">
                  <SelectValue placeholder="Select a course to review" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name} - {course.departmentName || course.departmentId || "Unknown Department"}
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
                    {attendanceDate ? new Date(attendanceDate).toLocaleDateString() : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={attendanceDate} onSelect={setAttendanceDate} />
                </PopoverContent>
              </Popover>
            </div>
            <div className="flex gap-2">
              {attendanceLock ? (
                <Button
                  onClick={handleUnlockAttendance}
                  variant="outline"
                  className="gap-2 bg-green-50 border-green-200 hover:bg-green-100"
                >
                  <Unlock className="h-4 w-4" />
                  Unlock Attendance
                </Button>
              ) : (
                <Dialog open={lockDialogOpen} onOpenChange={setLockDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="gap-2 bg-red-50 border-red-200 hover:bg-red-100">
                      <Lock className="h-4 w-4" />
                      Lock Attendance
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Lock Attendance for Course</DialogTitle>
                      <DialogDescription>
                        This will prevent class delegates and teachers from taking attendance for this course.
                        Only you (the monitor) will be able to record attendance.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="lock-reason">Reason for locking</Label>
                        <Textarea
                          id="lock-reason"
                          value={lockReason}
                          onChange={(e) => setLockReason(e.target.value)}
                          placeholder="Enter reason for locking attendance..."
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setLockDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleLockAttendance}>
                          Lock Attendance
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {attendanceLock && (
            <Alert className="mb-4 border-red-200 bg-red-50">
              <Lock className="h-4 w-4" />
              <AlertDescription>
                <strong>Attendance Locked:</strong> Class delegates and teachers cannot take attendance for this course.
                Reason: {lockReason}
              </AlertDescription>
            </Alert>
          )}

          {selectedCourse && students.length > 0 ? (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Attendance Review
                </CardTitle>
                <CardDescription>
                  Review attendance records - you cannot modify records, only report issues
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Recorded By</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => {
                      const record = attendanceRecords.find(r => r.studentId === student.uid)
                      return (
                        <TableRow key={student.uid}>
                          <TableCell>{student.displayName}</TableCell>
                          <TableCell>{student.email}</TableCell>
                          <TableCell>
                            <Badge variant={
                              record?.status === "present" ? "default" :
                              record?.status === "absent" ? "destructive" :
                              record?.status === "late" ? "secondary" : "outline"
                            }>
                              {record?.status || "Not Recorded"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {record ? new Date(record.createdAt).toLocaleString() : "N/A"}
                          </TableCell>
                          <TableCell>
                            <Dialog open={reportDialogOpen && selectedRecordForReport?.id === record?.id}
                                    onOpenChange={(open) => {
                                      setReportDialogOpen(open)
                                      if (!open) setSelectedRecordForReport(null)
                                    }}>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedRecordForReport(record || null)}
                                  disabled={!record}
                                >
                                  <Flag className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Report Attendance Issue</DialogTitle>
                                  <DialogDescription>
                                    Report an issue with {student.displayName}'s attendance record
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label htmlFor="report-type">Issue Type</Label>
                                    <Select value={reportType} onValueChange={(value: any) => setReportType(value)}>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="fraud">Potential Fraud</SelectItem>
                                        <SelectItem value="mistake">Recording Mistake</SelectItem>
                                        <SelectItem value="violation">Policy Violation</SelectItem>
                                        <SelectItem value="other">Other Issue</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div>
                                    <Label htmlFor="report-message">Description</Label>
                                    <Textarea
                                      id="report-message"
                                      value={reportMessage}
                                      onChange={(e) => setReportMessage(e.target.value)}
                                      placeholder="Describe the issue in detail..."
                                    />
                                  </div>
                                  <div className="flex justify-end gap-2">
                                    <Button variant="outline" onClick={() => setReportDialogOpen(false)}>
                                      Cancel
                                    </Button>
                                    <Button onClick={handleReportIssue}>
                                      Submit Report
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardContent className="p-8">
                <p className="text-center text-muted-foreground">
                  {selectedCourse
                    ? "No students found for this course."
                    : "Please select a course and date to review attendance records."}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{students.length}</div>
                <p className="text-xs text-muted-foreground">
                  In selected course
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Present Today</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Object.values(attendanceStatuses).filter(s => s === "present").length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Attendance rate: {students.length > 0 ? Math.round((Object.values(attendanceStatuses).filter(s => s === "present").length / students.length) * 100) : 0}%
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Issues Detected</CardTitle>
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{attendanceIssues.length}</div>
                <p className="text-xs text-muted-foreground">
                  Potential problems
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Reports Filed</CardTitle>
                <Flag className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">0</div>
                <p className="text-xs text-muted-foreground">
                  This session
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader>
                <CardTitle>Attendance Distribution</CardTitle>
                <CardDescription>Status breakdown for selected date</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={statusChartConfig} className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={attendanceStats}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent ? (percent * 100).toFixed(0) : 0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {attendanceStats.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
              <CardHeader>
                <CardTitle>Detected Issues</CardTitle>
                <CardDescription>Potential attendance problems requiring attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {attendanceIssues.length > 0 ? (
                    attendanceIssues.map((issue, index) => (
                      <Alert key={index} className={
                        issue.severity === "high" ? "border-red-200 bg-red-50" :
                        issue.severity === "medium" ? "border-orange-200 bg-orange-50" :
                        "border-yellow-200 bg-yellow-50"
                      }>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          <div className="font-medium">{issue.student.displayName}</div>
                          <div className="text-sm">{issue.description}</div>
                        </AlertDescription>
                      </Alert>
                    ))
                  ) : (
                    <div className="text-center text-muted-foreground py-8">
                      <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No issues detected in current attendance patterns.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Filed Reports</CardTitle>
              <CardDescription>Track your submitted reports and their status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center text-muted-foreground py-8">
                <Flag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No reports filed yet.</p>
                <p className="text-sm">Reports will appear here once submitted for review.</p>
              </div>
            </CardContent>
          </Card>

          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              <strong>Monitor Guidelines:</strong> As an attendance monitor, you can review records and report issues,
              but you cannot modify attendance data directly. All reports are reviewed by administrators.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>
        </div>
      </div>
    </div>
  )
}
