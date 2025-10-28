import { useState, useEffect } from "react"
import {
  getTeacherCourses,
  getStudentsInCourse,
  recordAttendance,
  getCourseAttendanceRecords,
  exportAttendanceAsCSV,
  getTeacherAttendanceStats,
  recordTeacherAttendance,
} from "@/app/actions/teacher-actions"
import type { Course, UserProfile, AttendanceRecord } from "@/types/user"
import {
  FileDown,
  GraduationCap,
  Users,
  BookOpen,
  CheckCircle,
  Clock,
  AlertTriangle,
  BarChart3,
  FileText,
  Plus,
  Download,
  UserCheck,
  Target,
  TrendingUp,
  Award,
  LogOut
} from "lucide-react"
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
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar } from "@/components/ui/calendar"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { logoutUser } from "@/lib/firebase-auth"
import { useRouter } from "next/navigation"

export default function TeacherDashboard() {
  const { user, userProfile } = useAuth()
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [selectedCourseDetails, setSelectedCourseDetails] = useState<Course | null>(null)
  const [students, setStudents] = useState<UserProfile[]>([])
  const [attendanceDate, setAttendanceDate] = useState<Date | undefined>(new Date())
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("")
  const [attendanceStatuses, setAttendanceStatuses] = useState<
    Record<string, "present" | "absent" | "late" | "excused">
  >({})
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("attendance")
  const [currentTime, setCurrentTime] = useState(new Date())
  const [teacherStats, setTeacherStats] = useState<{
    totalRecorded: number;
    todayRecorded: number;
    averageAttendanceRate: number;
    courseStats: Array<{
      courseId: string;
      courseName: string;
      totalRecords: number;
      presentCount: number;
      attendanceRate: number;
    }>;
  } | null>(null)
  const [teacherAttendanceDate, setTeacherAttendanceDate] = useState<Date | undefined>(new Date())
  const [teacherArrivalTime, setTeacherArrivalTime] = useState<string>("")
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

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

  useEffect(() => {
    if (user?.uid) {
      fetchCourses(user.uid)
      fetchTeacherStats(user.uid)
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

  const fetchTeacherStats = async (teacherId: string) => {
    try {
      const stats = await getTeacherAttendanceStats(teacherId)
      setTeacherStats(stats)
    } catch (error: any) {
      console.error("Error fetching teacher stats:", error)
      // Don't show error toast for stats as it's not critical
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
    status: string
  ) => {
    if (["present", "absent", "late", "excused"].includes(status)) {
      setAttendanceStatuses((prev) => ({
        ...prev,
        [studentId]: status as "present" | "absent" | "late" | "excused",
      }))
    }
  }

  const handleSubmitAttendance = async () => {
    if (!selectedCourse || !attendanceDate || !selectedTimeSlot || !user?.uid) {
      toast({
        title: "Error",
        description: "Please select a course, date, time slot, and ensure you are logged in.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      for (const student of students) {
        const status = attendanceStatuses[student.uid] || "absent"
        await recordAttendance(student.uid, selectedCourse, attendanceDate, status, user.uid, selectedTimeSlot)
      }
      
      // Refresh teacher stats after recording attendance
      if (user?.uid) {
        await fetchTeacherStats(user.uid)
      }
      
      // Refresh attendance records for the current course
      if (selectedCourse) {
        await fetchStudentsAndAttendance(selectedCourse, attendanceDate || new Date())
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

  // Chart configurations
  const attendanceChartConfig: ChartConfig = {
    present: { label: "Present", color: "hsl(var(--chart-1))" },
    absent: { label: "Absent", color: "hsl(var(--chart-2))" },
    late: { label: "Late", color: "hsl(var(--chart-3))" },
    excused: { label: "Excused", color: "hsl(var(--chart-4))" },
  }

  const courseStats = courses.map(course => {
    const courseRecords = attendanceRecords.filter(r => r.courseId === course.id)
    const present = courseRecords.filter(r => r.status === "present").length
    const total = courseRecords.length
    const attendanceRate = total > 0 ? Math.round((present / total) * 100) : 0

    return {
      course: course.name.length > 15 ? course.name.substring(0, 15) + '...' : course.name,
      present,
      absent: courseRecords.filter(r => r.status === "absent").length,
      late: courseRecords.filter(r => r.status === "late").length,
      excused: courseRecords.filter(r => r.status === "excused").length,
      attendanceRate
    }
  })

  const todayStats = [
    { name: "Present", value: Object.values(attendanceStatuses).filter(s => s === "present").length, fill: "hsl(var(--chart-1))" },
    { name: "Absent", value: Object.values(attendanceStatuses).filter(s => s === "absent").length, fill: "hsl(var(--chart-2))" },
    { name: "Late", value: Object.values(attendanceStatuses).filter(s => s === "late").length, fill: "hsl(var(--chart-3))" },
    { name: "Excused", value: Object.values(attendanceStatuses).filter(s => s === "excused").length, fill: "hsl(var(--chart-4))" },
  ]

  if (loading && !selectedCourse) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Dashboard</h2>
          <p className="text-gray-600">Please wait while we fetch your data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Modern Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-white/20 shadow-lg">
        <div className="flex h-16 items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                Teacher Dashboard
              </h1>
              <p className="text-xs text-muted-foreground">
                {currentTime.toLocaleDateString()} • {currentTime.toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Avatar className="h-8 w-8 ring-2 ring-emerald-100">
              <AvatarImage src={userProfile?.photoURL || ""} />
              <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-xs">
                {userProfile?.displayName?.charAt(0)?.toUpperCase() || "T"}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm font-medium">{userProfile?.displayName}</p>
              <p className="text-xs text-muted-foreground">{userProfile?.email}</p>
            </div>
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="gap-2 hover:bg-red-50 hover:border-red-200"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 rounded-2xl p-8 text-white shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    Welcome back, Professor {userProfile?.displayName?.split(' ')[0] || 'Teacher'}! 👨‍🏫
                  </h2>
                  <p className="text-emerald-100 text-lg mb-4">
                    Manage your courses and track student attendance with ease.
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">{courses.length}</div>
                      <div className="text-sm text-emerald-100">Courses Teaching</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">
                        {courses.reduce((total, course) => total + (course.students?.length || 0), 0)}
                      </div>
                      <div className="text-sm text-emerald-100">Total Students</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">
                        {teacherStats?.averageAttendanceRate || 0}%
                      </div>
                      <div className="text-sm text-emerald-100">Avg Attendance</div>
                    </div>
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-4">
                  <div className="text-center">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold ${
                      courses.length > 0 ? 'bg-green-500' : 'bg-blue-500'
                    } text-white shadow-lg`}>
                      {courses.length > 0 ? '📚' : '🎯'}
                    </div>
                    <p className="text-sm text-emerald-100 mt-2">
                      {courses.length > 0 ? 'Ready to teach!' : 'Set up your courses'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
            <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-emerald-700">My Courses</CardTitle>
                <BookOpen className="h-4 w-4 text-emerald-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-emerald-800">{courses.length}</div>
                <p className="text-xs text-emerald-600">
                  Active courses this semester
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-700">Total Students</CardTitle>
                <Users className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-800">
                  {courses.reduce((total, course) => total + (course.students?.length || 0), 0)}
                </div>
                <p className="text-xs text-blue-600">
                  Students across all courses
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-green-700">Today's Attendance</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-800">
                  {teacherStats?.todayRecorded || 0}
                </div>
                <p className="text-xs text-green-600">
                  Records today
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-purple-700">Avg Attendance</CardTitle>
                <Target className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-800">
                  {teacherStats?.averageAttendanceRate || 0}%
                </div>
                <p className="text-xs text-purple-600">
                  Overall performance
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-4 bg-white/50 backdrop-blur-sm">
              <TabsTrigger value="attendance" className="gap-2">
                <UserCheck className="h-4 w-4" />
                Take Attendance
              </TabsTrigger>
              <TabsTrigger value="teacher-attendance" className="gap-2">
                <Clock className="h-4 w-4" />
                My Attendance
              </TabsTrigger>
              <TabsTrigger value="analytics" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Course Analytics
              </TabsTrigger>
              <TabsTrigger value="records" className="gap-2">
                <FileText className="h-4 w-4" />
                Attendance Records
              </TabsTrigger>
            </TabsList>

            <TabsContent value="attendance" className="space-y-6">
              {/* Course Selection */}
              <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-emerald-600" />
                    Select Course & Date
                  </CardTitle>
                  <CardDescription>Choose a course and date to record attendance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Select Course</label>
                      <select
                        className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                        value={selectedCourse || ""}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                      >
                        <option value="">Choose a course...</option>
                        {courses.map((course) => (
                          <option key={course.id} value={course.id}>
                            {course.name} - {course.departmentId || "Unknown Dept"} ({course.students?.length || 0} students)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Attendance Date</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal h-12",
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
                            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Time Slot</label>
                      <select
                        className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                        value={selectedTimeSlot}
                        onChange={(e) => setSelectedTimeSlot(e.target.value)}
                      >
                        <option value="">Select time slot...</option>
                        <option value="08:00 AM - 09:00 AM">08:00 AM - 09:00 AM</option>
                        <option value="09:00 AM - 10:00 AM">09:00 AM - 10:00 AM</option>
                        <option value="10:00 AM - 11:00 AM">10:00 AM - 11:00 AM</option>
                        <option value="11:00 AM - 12:00 PM">11:00 AM - 12:00 PM</option>
                        <option value="12:00 PM - 01:00 PM">12:00 PM - 01:00 PM</option>
                        <option value="01:00 PM - 02:00 PM">01:00 PM - 02:00 PM</option>
                        <option value="02:00 PM - 03:00 PM">02:00 PM - 03:00 PM</option>
                        <option value="03:00 PM - 04:00 PM">03:00 PM - 04:00 PM</option>
                        <option value="04:00 PM - 05:00 PM">04:00 PM - 05:00 PM</option>
                        <option value="05:00 PM - 06:00 PM">05:00 PM - 06:00 PM</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Course Details */}
              {selectedCourseDetails && (
                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-teal-600" />
                      Course Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-blue-900">{selectedCourseDetails.name}</h4>
                        <p className="text-sm text-blue-700">Course Name</p>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-green-900">{selectedCourseDetails.students?.length || 0}</h4>
                        <p className="text-sm text-green-700">Enrolled Students</p>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-purple-900">{selectedCourseDetails.semester}</h4>
                        <p className="text-sm text-purple-700">Semester</p>
                      </div>
                      <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-orange-900">{selectedCourseDetails.levelId || "N/A"}</h4>
                        <p className="text-sm text-orange-700">Level</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Attendance Table */}
              {selectedCourse && students.length > 0 ? (
                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <UserCheck className="h-5 w-5 text-emerald-600" />
                          Mark Attendance
                        </CardTitle>
                        <CardDescription>
                          Record attendance for {selectedCourseDetails?.name} on {attendanceDate ? format(attendanceDate, "PPP") : "selected date"}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={handleSubmitAttendance}
                          disabled={loading}
                          className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                        >
                          <CheckCircle className="h-4 w-4" />
                          {loading ? "Recording..." : "Record Attendance"}
                        </Button>
                        <Button
                          variant="outline"
                          className="gap-2"
                          onClick={() => {
                            if (selectedCourse && selectedCourseDetails) {
                              const downloadAttendance = async () => {
                                try {
                                  const csv = await exportAttendanceAsCSV(selectedCourse, user?.uid || "", selectedCourseDetails.name);
                                  const blob = new Blob([csv], { type: 'text/csv' });
                                  const url = URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = `attendance_${selectedCourseDetails.name.replace(/\s+/g, '_')}.csv`;
                                  document.body.appendChild(a);
                                  a.click();
                                  document.body.removeChild(a);
                                  URL.revokeObjectURL(url);

                                  toast({
                                    title: "Success",
                                    description: "Attendance records downloaded successfully.",
                                  });
                                } catch (error: any) {
                                  toast({
                                    title: "Error",
                                    description: `Failed to download attendance: ${error.message}`,
                                    variant: "destructive",
                                  });
                                }
                              };
                              downloadAttendance();
                            }
                          }}
                        >
                          <Download className="h-4 w-4" />
                          Export CSV
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="rounded-lg border bg-white overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-50">
                            <TableHead className="font-semibold">Student</TableHead>
                            <TableHead className="font-semibold">Email</TableHead>
                            <TableHead className="font-semibold">Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {students.map((student) => (
                            <TableRow key={student.uid} className="hover:bg-gray-50">
                              <TableCell className="font-medium">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage src={student.photoURL || ""} />
                                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs">
                                      {student.displayName?.charAt(0)?.toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span>{student.displayName}</span>
                                </div>
                              </TableCell>
                              <TableCell className="text-muted-foreground">{student.email}</TableCell>
                              <TableCell>
                                <select
                                  className="w-full p-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                                  value={attendanceStatuses[student.uid] || "absent"}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    if (["present", "absent", "late", "excused"].includes(value)) {
                                      handleAttendanceChange(student.uid, value);
                                    }
                                  }}
                                >
                                  <option value="present">✅ Present</option>
                                  <option value="absent">❌ Absent</option>
                                  <option value="late">⏰ Late</option>
                                  <option value="excused">📝 Excused</option>
                                </select>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              ) : selectedCourse ? (
                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardContent className="p-8">
                    <div className="text-center">
                      <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Enrolled</h3>
                      <p className="text-muted-foreground">
                        This course doesn't have any enrolled students yet.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardContent className="p-8">
                    <div className="text-center">
                      <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Course</h3>
                      <p className="text-muted-foreground">
                        Choose a course from the dropdown above to start recording attendance.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="teacher-attendance" className="space-y-6">
              <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-emerald-600" />
                    Record My Attendance
                  </CardTitle>
                  <CardDescription>Mark your arrival time and upload verification video</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Attendance Date</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal h-12",
                              !teacherAttendanceDate && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {teacherAttendanceDate ? format(teacherAttendanceDate, "PPP") : <span>Pick a date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={teacherAttendanceDate}
                            onSelect={setTeacherAttendanceDate}
                            disabled={(date) => date > new Date()}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Arrival Time</label>
                      <input
                        type="time"
                        className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                        value={teacherArrivalTime}
                        onChange={(e) => setTeacherArrivalTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Verification Video (Optional)</label>
                    <input
                      type="file"
                      accept="video/*"
                      className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-white"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setVideoFile(file);
                        }
                      }}
                    />
                    <p className="text-xs text-muted-foreground">
                      Upload a short video showing your arrival (max 50MB)
                    </p>
                  </div>

                  <Button
                    onClick={async () => {
                      if (!teacherAttendanceDate || !teacherArrivalTime || !user?.uid) {
                        toast({
                          title: "Error",
                          description: "Please select a date, arrival time, and ensure you are logged in.",
                          variant: "destructive",
                        });
                        return;
                      }

                      setLoading(true);
                      try {
                        // Convert time string to Date object
                        const [hours, minutes] = teacherArrivalTime.split(':').map(Number);
                        const arrivalDateTime = new Date(teacherAttendanceDate);
                        arrivalDateTime.setHours(hours, minutes, 0, 0);

                        let videoUrl: string | undefined;

                        // Upload video to Firebase Storage if provided
                        if (videoFile) {
                          const { getStorage, ref, uploadBytes, getDownloadURL } = await import("firebase/storage");
                          const { storage } = await import("@/lib/firebase-config");

                          const firebaseStorage = getStorage();
                          const videoFileName = `teacher_attendance/${user.uid}/${teacherAttendanceDate.toISOString().split('T')[0]}_${Date.now()}.webm`;
                          const videoRef = ref(firebaseStorage, videoFileName);
                          const snapshot = await uploadBytes(videoRef, videoFile);
                          videoUrl = await getDownloadURL(snapshot.ref);
                        }

                        await recordTeacherAttendance(
                          user.uid,
                          teacherAttendanceDate,
                          arrivalDateTime,
                          videoUrl
                        );

                        toast({
                          title: "Success",
                          description: "Your attendance has been recorded successfully.",
                        });

                        // Reset form
                        setTeacherAttendanceDate(new Date());
                        setTeacherArrivalTime("");
                        setVideoFile(null);
                      } catch (error: any) {
                        toast({
                          title: "Error",
                          description: `Failed to record attendance: ${error.message}`,
                          variant: "destructive",
                        });
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading}
                    className="gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                  >
                    <CheckCircle className="h-4 w-4" />
                    {loading ? "Recording..." : "Record My Attendance"}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardHeader>
                    <CardTitle>Today's Attendance Overview</CardTitle>
                    <CardDescription>Current attendance status distribution</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={attendanceChartConfig} className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={todayStats}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {todayStats.map((entry, index) => (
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
                    <CardTitle>Course Performance</CardTitle>
                    <CardDescription>Attendance rates across your courses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={attendanceChartConfig} className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={courseStats}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="course" angle={-45} textAnchor="end" height={80} />
                          <YAxis />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="attendanceRate" fill="var(--color-present)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Course Stats Table */}
              <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                <CardHeader>
                  <CardTitle>Detailed Course Statistics</CardTitle>
                  <CardDescription>Comprehensive attendance data for all your courses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {courseStats.map((course, index) => (
                      <div key={index} className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-blue-900">{course.course}</h4>
                          <Badge variant={course.attendanceRate >= 80 ? "default" : course.attendanceRate >= 70 ? "secondary" : "destructive"}>
                            {course.attendanceRate}% Attendance
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="text-center">
                            <div className="text-lg font-bold text-green-600">{course.present}</div>
                            <div className="text-muted-foreground">Present</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-red-600">{course.absent}</div>
                            <div className="text-muted-foreground">Absent</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-yellow-600">{course.late}</div>
                            <div className="text-muted-foreground">Late</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-blue-600">{course.excused}</div>
                            <div className="text-muted-foreground">Excused</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="records" className="space-y-6">
              <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-indigo-600" />
                    Attendance Records History
                  </CardTitle>
                  <CardDescription>Complete history of attendance records across all your courses</CardDescription>
                </CardHeader>
                <CardContent>
                  {attendanceRecords.length > 0 ? (
                    <div className="rounded-lg border bg-white overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-50">
                            <TableHead className="font-semibold">Date</TableHead>
                            <TableHead className="font-semibold">Course</TableHead>
                            <TableHead className="font-semibold">Student</TableHead>
                            <TableHead className="font-semibold">Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {attendanceRecords.slice(0, 50).map((record) => {
                            const course = courses.find(c => c.id === record.courseId)
                            const student = students.find(s => s.uid === record.studentId)
                            return (
                              <TableRow key={record.id} className="hover:bg-gray-50">
                                <TableCell>{format(new Date(record.date), "MMM dd, yyyy")}</TableCell>
                                <TableCell className="font-medium">{course?.name || "Unknown Course"}</TableCell>
                                <TableCell>{student?.displayName || "Unknown Student"}</TableCell>
                                <TableCell>
                                  <Badge variant={
                                    record.status === "present" ? "default" :
                                    record.status === "absent" ? "destructive" :
                                    record.status === "late" ? "secondary" : "outline"
                                  }>
                                    {record.status}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            )
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Records Yet</h3>
                      <p className="text-muted-foreground">
                        Attendance records will appear here once you start recording attendance for your courses.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}