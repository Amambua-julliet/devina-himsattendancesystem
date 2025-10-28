"use client"

import { useState, useEffect } from "react"
import {
  getDelegateCourses,
  getStudentsInCourseForDelegate,
  getCourseAttendanceRecordsDelegate,
  getCourseTeacher,
  exportAttendanceAsCSV,
  getAllSchools,
  getDepartmentsBySchool,
  getLevelsByDepartment,
  getDelegateCoursesByFilters,
  getAllLevels,
  getAllTeachers,
  getDelegateCoursesByTeacherAndLevel,
  recordAttendanceDelegate,
  recordTeacherAttendanceDelegate,
  getStudentsUnderTeacherForDelegate,
} from "@/app/actions/delegate-actions"
import {
  getTeacherCoursesWithDetails,
  getStudentAttendanceForCourse,
} from "@/app/actions/student-attendance-actions"
import {
  getStudentAttendanceForCourse as getStudentAttendanceForCourseAdmin,
} from "@/app/actions/student-attendance-actions"
import type { Course, UserProfile, AttendanceRecord, School, Department, Level } from "@/types/user"
import { useAuth } from "@/hooks/use-auth"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { CalendarIcon, FileDown, AlertTriangle, Flag, TrendingDown, Users, BarChart3, Eye, MessageSquare, Menu, Settings, Bell, Search, Plus, UserCheck, ClipboardList, Activity, CheckCircle, Clock, XCircle, Award, Target, GraduationCap, Building, BookOpen, TrendingUp } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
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

type StudentAttendanceData = {
  student: UserProfile;
  attendanceRecords: AttendanceRecord[];
  attendanceStats: {
    totalRecords: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
    attendanceRate: number;
  };
}

type AttendanceOverview = {
  course: Course & {
    schoolName?: string;
    departmentName?: string;
    levelName?: string;
  };
  attendanceData: StudentAttendanceData[];
  overallStats: {
    totalStudents: number;
    totalRecords: number;
    averageAttendanceRate: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
  };
}

const chartConfig = {
  present: {
    label: "Present",
    color: "hsl(var(--chart-1))",
  },
  absent: {
    label: "Absent",
    color: "hsl(var(--chart-2))",
  },
  late: {
    label: "Late",
    color: "hsl(var(--chart-3))",
  },
  excused: {
    label: "Excused",
    color: "hsl(var(--chart-4))",
  },
} satisfies ChartConfig

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function ClassDelegateDashboard() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null)
  const [selectedCourseDetails, setSelectedCourseDetails] = useState<Course | null>(null)
  const [attendanceData, setAttendanceData] = useState<AttendanceOverview | null>(null)
  const [filteredStudents, setFilteredStudents] = useState<StudentAttendanceData[]>([])
  const [loading, setLoading] = useState(true)
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [activeTab, setActiveTab] = useState("attendance")
  const [searchTerm, setSearchTerm] = useState("")
  const [attendanceFilter, setAttendanceFilter] = useState<string>("all")
  const { toast } = useToast()

  // New state for cascading selectors
  const [schools, setSchools] = useState<School[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [levels, setLevels] = useState<Level[]>([])
  const [allLevels, setAllLevels] = useState<Level[]>([])
  const [selectedSchool, setSelectedSchool] = useState<string>("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("")
  const [selectedLevel, setSelectedLevel] = useState<string>("")
  const [teachers, setTeachers] = useState<UserProfile[]>([])
  const [selectedTeacher, setSelectedTeacher] = useState<string>("")
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([])

  // Additional state variables for attendance functionality
  const [students, setStudents] = useState<UserProfile[]>([])
  const [attendanceStatuses, setAttendanceStatuses] = useState<Record<string, "present" | "absent" | "late" | "excused">>({})
  const [attendanceDate, setAttendanceDate] = useState<Date | undefined>(new Date())
  const [teacher, setTeacher] = useState<UserProfile | null>(null)
  const [teacherAttendanceStatus, setTeacherAttendanceStatus] = useState<"present" | "absent" | "late">("present")
  const [correctionDialogOpen, setCorrectionDialogOpen] = useState(false)
  const [reportDialogOpen, setReportDialogOpen] = useState(false)
  const [selectedStudentForReport, setSelectedStudentForReport] = useState<UserProfile | null>(null)
  const [reportType, setReportType] = useState<string>("mistake")
  const [reportMessage, setReportMessage] = useState<string>("")
  const [studentsLoading, setStudentsLoading] = useState(false)
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])

  // Student Attendance View state
  const [selectedTeacherForAttendance, setSelectedTeacherForAttendance] = useState<string>("")
  const [selectedCourseForAttendance, setSelectedCourseForAttendance] = useState<string>("")
  const [studentAttendanceData, setStudentAttendanceData] = useState<AttendanceOverview | null>(null)
  const [filteredAttendanceStudents, setFilteredAttendanceStudents] = useState<StudentAttendanceData[]>([])
  const [attendanceViewLoading, setAttendanceViewLoading] = useState(false)
  const [attendanceViewCourses, setAttendanceViewCourses] = useState<Course[]>([])
  const [attendanceViewTeachers, setAttendanceViewTeachers] = useState<UserProfile[]>([])
  const [attendanceSearchTerm, setAttendanceSearchTerm] = useState("")
  const [attendanceViewFilter, setAttendanceViewFilter] = useState<string>("all")

  // Students by Teacher state
  const [studentsByTeacher, setStudentsByTeacher] = useState<Array<UserProfile & { courseName: string; courseId: string }>>([])
  const [studentsByTeacherLoading, setStudentsByTeacherLoading] = useState(false)
  const [selectedTeacherForStudents, setSelectedTeacherForStudents] = useState<string>("")
  const [studentsByTeacherSearchTerm, setStudentsByTeacherSearchTerm] = useState("")
  const [teacherCourses, setTeacherCourses] = useState<Course[]>([])
  const [selectedCourseForTeacherView, setSelectedCourseForTeacherView] = useState<string>("")
  const [teacherViewAttendanceData, setTeacherViewAttendanceData] = useState<AttendanceOverview | null>(null)
  const [teacherViewLoading, setTeacherViewLoading] = useState(false)
  const [selectedTeacherProfile, setSelectedTeacherProfile] = useState<UserProfile | null>(null)
  const [teacherAttendanceStatusForStudents, setTeacherAttendanceStatusForStudents] = useState<"present" | "absent" | "late">("present")
  const [attendanceDateForStudents, setAttendanceDateForStudents] = useState<Date | undefined>(new Date())
  const [studentAttendanceStatuses, setStudentAttendanceStatuses] = useState<Record<string, "present" | "absent" | "late" | "excused">>({})

  useEffect(() => {
    if (user?.uid) {
      fetchCourses(user.uid)
      fetchSchools()
      fetchAllLevels()
      fetchTeachers()
    }
  }, [user])

  // Reset selected course when filters change
  useEffect(() => {
    setSelectedCourse(null);
    setStudents([]);
    setAttendanceStatuses({});
    setSelectedCourseDetails(null);
    setTeacher(null);
  }, [selectedSchool, selectedDepartment, selectedLevel, selectedTeacher])

  // Fetch departments when school changes
  useEffect(() => {
    if (selectedSchool) {
      fetchDepartments(selectedSchool)
      setSelectedDepartment("")
      setSelectedLevel("")
    } else {
      setDepartments([])
      setLevels([])
    }
  }, [selectedSchool])

  // Fetch levels when department changes (for reference, though not used in UI now)
  useEffect(() => {
    if (selectedDepartment) {
      fetchLevels(selectedDepartment)
      setSelectedLevel("")
    } else {
      setLevels([])
    }
  }, [selectedDepartment])

  // Filter courses when filters change
  useEffect(() => {
    if (user?.uid) {
      fetchFilteredCourses(user.uid, selectedSchool, selectedDepartment, selectedLevel, selectedTeacher)
    }
  }, [user, selectedSchool, selectedDepartment, selectedLevel, selectedTeacher])

  useEffect(() => {
    if (selectedCourse && courses.length > 0) {
      // Find the selected course details from the current courses list
      const course = courses.find(c => c.id === selectedCourse)
      setSelectedCourseDetails(course || null)
      
      if (course) {
        // Fetch students and attendance for the selected course
        fetchStudentsAndAttendance(selectedCourse, attendanceDate || new Date())
        
        // Fetch teacher for the selected course
        fetchCourseTeacher(selectedCourse)
      }
    } else {
      setStudents([])
      setAttendanceStatuses({})
      setSelectedCourseDetails(null)
      setTeacher(null)
    }
  }, [selectedCourse, attendanceDate, courses]) // Added courses to dependency array

  const fetchCourses = async (delegateId: string) => {
    setLoading(true)
    try {
      const courseList = await getDelegateCourses(delegateId)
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

  const fetchSchools = async () => {
    try {
      const schoolList = await getAllSchools()
      setSchools(schoolList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch schools: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const fetchAllLevels = async () => {
    try {
      const levelList = await getAllLevels()
      setAllLevels(levelList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch all levels: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const fetchDepartments = async (schoolId: string) => {
    try {
      const departmentList = await getDepartmentsBySchool(schoolId)
      setDepartments(departmentList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch departments: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const fetchLevels = async (departmentId: string) => {
    try {
      const levelList = await getLevelsByDepartment(departmentId)
      setLevels(levelList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch levels: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const fetchFilteredCourses = async (delegateId: string, schoolId?: string, departmentId?: string, levelName?: string, teacherId?: string) => {
    setLoading(true)
    try {
      let courseList: Course[]
      if (teacherId) {
        // If teacher is selected, use teacher and level filtering
        courseList = await getDelegateCoursesByTeacherAndLevel(delegateId, teacherId, levelName || undefined, schoolId, departmentId)
      } else {
        // Otherwise, use the regular filters
        let levelId: string | undefined
        if (levelName) {
          const level = allLevels.find(l => l.name.toLowerCase() === levelName.toLowerCase())
          levelId = level?.id
        }
        courseList = await getDelegateCoursesByFilters(delegateId, schoolId, departmentId, levelId)
      }
      setCourses(courseList)
      
      // Debug log to see what courses are returned
      console.log('Filtered courses:', courseList);
      
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch filtered courses: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchTeachers = async () => {
    try {
      const teacherList = await getAllTeachers()
      setTeachers(teacherList)
      setAttendanceViewTeachers(teacherList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch teachers: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const fetchStudentsByTeacher = async (teacherId: string) => {
    if (!user?.uid) return

    setStudentsByTeacherLoading(true)
    try {
      // First fetch teacher's courses
      const courses = await getTeacherCoursesWithDetails(teacherId)
      setTeacherCourses(courses)
      setSelectedCourseForTeacherView("")
      setTeacherViewAttendanceData(null)

      // Fetch teacher profile
      const teacherProfile = teachers.find(t => t.uid === teacherId) || null
      setSelectedTeacherProfile(teacherProfile)

      // Then fetch students
      const students = await getStudentsUnderTeacherForDelegate(user.uid, teacherId)
      setStudentsByTeacher(students)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch students: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setStudentsByTeacherLoading(false)
    }
  }

  const fetchTeacherViewAttendanceData = async (courseId: string) => {
    setTeacherViewLoading(true)
    try {
      const data = await getStudentAttendanceForCourseAdmin(courseId)
      setTeacherViewAttendanceData(data)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch attendance data: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setTeacherViewLoading(false)
    }
  }
  
  const fetchCourseTeacher = async (courseId: string) => {
    try {
      const teacherData = await getCourseTeacher(courseId)
      setTeacher(teacherData)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch teacher: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const fetchStudentsAndAttendance = async (courseId: string, date: Date) => {
    setStudentsLoading(true)
    try {
      console.log('Fetching students for course:', courseId);
  const studentList = await getStudentsInCourseForDelegate(courseId, user?.uid || "")
      console.log('Students fetched:', studentList);
      setStudents(studentList)

      const records = await getCourseAttendanceRecordsDelegate(courseId)
      setAttendanceRecords(records)

      const dateString = format(date, "yyyy-MM-dd")
      const currentDayRecords = records.filter((record) => format(record.date, "yyyy-MM-dd") === dateString)

      const initialStatuses: Record<string, "present" | "absent" | "late" | "excused"> = {}
      studentList.forEach((student) => {
        const record = currentDayRecords.find((rec) => rec.studentId === student.uid)
        initialStatuses[student.uid] = record ? record.status : "absent"
      })
      setAttendanceStatuses(initialStatuses)
    } catch (error: any) {
      console.error('Error fetching students:', error);
      toast({
        title: "Error",
        description: `Failed to fetch students or attendance: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setStudentsLoading(false)
    }
  }

  const handleAttendanceChange = (studentId: string, status: "present" | "absent" | "late" | "excused") => {
    setAttendanceStatuses((prev) => ({
      ...prev,
      [studentId]: status,
    }))
  }

  const handleStudentAttendanceChange = (studentId: string, status: "present" | "absent" | "late" | "excused") => {
    setStudentAttendanceStatuses((prev) => ({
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
        await recordAttendanceDelegate(student.uid, selectedCourse, attendanceDate, status, user.uid)
      }
      toast({
        title: "Success",
        description: "Attendance recorded successfully.",
      })
      // Refresh data
      fetchStudentsAndAttendance(selectedCourse, attendanceDate)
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

  const handleReportIssue = async () => {
    if (!selectedStudentForReport || !reportMessage.trim()) {
      toast({
        title: "Error",
        description: "Please provide all required information.",
        variant: "destructive",
      })
      return
    }

    // Here you would typically send the report to the system
    // For now, we'll just show a success message
    toast({
      title: "Report Submitted",
      description: `Your ${reportType} report for ${selectedStudentForReport.displayName} has been submitted.`,
    })

    setReportDialogOpen(false)
    setReportMessage("")
    setSelectedStudentForReport(null)
  }

  const handleRequestCorrection = async (studentId: string, currentStatus: string) => {
    // Here you would typically send a correction request
    toast({
      title: "Correction Requested",
      description: "Your correction request has been submitted for review.",
    })
    setCorrectionDialogOpen(false)
  }

  // Calculate attendance analytics
  const getAttendanceAnalytics = () => {
    const studentStats = students.map(student => {
      const studentRecords = attendanceRecords.filter(record => record.studentId === student.uid)
      const totalClasses = studentRecords.length
      const presentCount = studentRecords.filter(record => record.status === "present").length
      const absentCount = studentRecords.filter(record => record.status === "absent").length
      const lateCount = studentRecords.filter(record => record.status === "late").length
      const attendanceRate = totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0

      return {
        name: student.displayName,
        totalClasses,
        present: presentCount,
        absent: absentCount,
        late: lateCount,
        attendanceRate: Math.round(attendanceRate),
        status: attendanceRate < 75 ? "at-risk" : attendanceRate < 85 ? "warning" : "good"
      }
    })

    return studentStats
  }

  const analytics = getAttendanceAnalytics()

  // Chart configurations
  const attendanceRateChartConfig: ChartConfig = {
    attendanceRate: {
      label: "Attendance Rate (%)",
      color: "hsl(var(--chart-1))",
    },
  }

  const statusChartConfig: ChartConfig = {
    present: {
      label: "Present",
      color: "hsl(var(--chart-1))",
    },
    absent: {
      label: "Absent",
      color: "hsl(var(--chart-2))",
    },
    late: {
      label: "Late",
      color: "hsl(var(--chart-3))",
    },
  }

  const attendanceRateData = analytics.map(student => ({
    name: student.name.split(' ')[0], // First name only for chart
    attendanceRate: student.attendanceRate,
  }))

  const statusData = [
    { name: "Present", value: analytics.reduce((sum, s) => sum + s.present, 0), fill: "hsl(var(--chart-1))" },
    { name: "Absent", value: analytics.reduce((sum, s) => sum + s.absent, 0), fill: "hsl(var(--chart-2))" },
    { name: "Late", value: analytics.reduce((sum, s) => sum + s.late, 0), fill: "hsl(var(--chart-3))" },
  ]

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-orange-50 to-pink-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Dashboard</h2>
          <p className="text-gray-600">Please wait while we fetch your data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-orange-50 to-pink-50">
      {/* Modern Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-white/20 shadow-lg">
        <div className="flex h-16 items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-orange-600 shadow-lg">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-orange-600 bg-clip-text text-transparent">
                Class Delegate Dashboard
              </h1>
              <p className="text-xs text-muted-foreground">
                {new Date().toLocaleDateString()} • {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Avatar className="h-8 w-8 ring-2 ring-purple-100">
              <AvatarImage src={user?.photoURL || ""} />
              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-orange-600 text-white text-xs">
                {user?.displayName?.charAt(0)?.toUpperCase() || "D"}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm font-medium">{user?.displayName}</p>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="bg-gradient-to-r from-purple-600 via-orange-600 to-pink-600 rounded-2xl p-8 text-white shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    Welcome back, {user?.displayName?.split(' ')[0] || 'Delegate'}! 👥
                  </h2>
                  <p className="text-purple-100 text-lg mb-4">
                    Monitor your classmates' attendance and help maintain class discipline.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold">{courses.length}</div>
                      <div className="text-sm text-purple-100">Courses</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold">{students.length}</div>
                      <div className="text-sm text-purple-100">Classmates</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
                      <div className="text-2xl font-bold">{analytics.length > 0 ? Math.round(analytics.reduce((sum, s) => sum + s.attendanceRate, 0) / analytics.length) : 0}%</div>
                      <div className="text-sm text-purple-100">Avg Attendance</div>
                    </div>
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-4">
                  <div className="text-center">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold ${
                      courses.length > 0 ? 'bg-green-500' : 'bg-blue-500'
                    } text-white shadow-lg`}>
                      {courses.length > 0 ? '📊' : '🎯'}
                    </div>
                    <p className="text-sm text-purple-100 mt-2">
                      {courses.length > 0 ? 'Ready to monitor!' : 'Select a course'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>



      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="students-by-teacher">Students by Teacher</TabsTrigger>
          <TabsTrigger value="analytics">Class Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports & Issues</TabsTrigger>
        </TabsList>

        <TabsContent value="students-by-teacher" className="space-y-4">
          {/* Remove the old attendance tab content and make this the main content */}
          <Card>
            <CardHeader>
              <CardTitle>Students by Teacher</CardTitle>
              <CardDescription>Select a teacher to view all students under their courses</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="teacher-select-students">Select Teacher</Label>
                  <select
                    id="teacher-select-students"
                    value={selectedTeacherForStudents}
                    onChange={(e) => {
                      const value = e.target.value
                      setSelectedTeacherForStudents(value)
                      if (value) {
                        fetchStudentsByTeacher(value)
                      } else {
                        setStudentsByTeacher([])
                        setTeacherCourses([])
                        setSelectedCourseForTeacherView("")
                        setTeacherViewAttendanceData(null)
                        setSelectedTeacherProfile(null)
                      }
                    }}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select a teacher</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.uid} value={teacher.uid}>
                        {teacher.displayName || "Unknown Teacher"}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="course-select-teacher-view">Select Course</Label>
                  <select
                    id="course-select-teacher-view"
                    value={selectedCourseForTeacherView}
                    onChange={(e) => {
                      const value = e.target.value
                      setSelectedCourseForTeacherView(value)
                      if (value) {
                        fetchTeacherViewAttendanceData(value)
                      } else {
                        setTeacherViewAttendanceData(null)
                      }
                    }}
                    disabled={!selectedTeacherForStudents}
                    className="w-full p-2 border border-gray-300 rounded-md disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <option value="">
                      {selectedTeacherForStudents ? "Select a course" : "Select teacher first"}
                    </option>
                    {teacherCourses.map((course) => (
                      <option key={course.id} value={course.id}>
                        {course.name} - {course.levelName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Teacher Attendance Section */}
              {selectedTeacherProfile && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border">
                  <h3 className="text-lg font-semibold mb-4">Record Teacher Attendance</h3>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={selectedTeacherProfile.photoURL || ""} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                        {selectedTeacherProfile.displayName?.charAt(0)?.toUpperCase() || "T"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium">{selectedTeacherProfile.displayName}</p>
                      <p className="text-sm text-muted-foreground">{selectedTeacherProfile.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor="teacher-status-students">Status:</Label>
                      <select
                        value={teacherAttendanceStatusForStudents}
                        onChange={(e) => setTeacherAttendanceStatusForStudents(e.target.value as "present" | "absent" | "late")}
                        className="w-[120px] p-2 border border-gray-300 rounded-md"
                        id="teacher-status-students"
                      >
                        <option value="present">Present</option>
                        <option value="absent">Absent</option>
                        <option value="late">Late</option>
                      </select>
                      <Button
                        onClick={async () => {
                          if (!selectedCourseForTeacherView || !attendanceDateForStudents || !user?.uid || !selectedTeacherProfile) {
                            toast({
                              title: "Error",
                              description: "Missing required information.",
                              variant: "destructive",
                            })
                            return
                          }

                          try {
                            await recordTeacherAttendanceDelegate(
                              selectedTeacherProfile.uid,
                              selectedCourseForTeacherView,
                              attendanceDateForStudents,
                              teacherAttendanceStatusForStudents,
                              user.uid
                            )
                            toast({
                              title: "Success",
                              description: "Teacher attendance recorded successfully.",
                            })
                          } catch (error: any) {
                            toast({
                              title: "Error",
                              description: `Failed to record teacher attendance: ${error.message}`,
                              variant: "destructive",
                            })
                          }
                        }}
                      >
                        Record
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {selectedTeacherForStudents && studentsByTeacher.length > 0 && (
                <div className="mt-4">
                  <Label htmlFor="search-students">Search Students</Label>
                  <Input
                    id="search-students"
                    type="text"
                    placeholder="Search by student name..."
                    value={studentsByTeacherSearchTerm}
                    onChange={(e) => setStudentsByTeacherSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {selectedTeacherForStudents && (
            <>
              {studentsByTeacherLoading ? (
                <Card>
                  <CardContent className="p-8">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                      <p className="text-muted-foreground">Loading students...</p>
                    </div>
                  </CardContent>
                </Card>
              ) : studentsByTeacher.length > 0 ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Students Under Selected Teacher</CardTitle>
                    <CardDescription>
                      {studentsByTeacher.length} student{studentsByTeacher.length !== 1 ? 's' : ''} found
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Student Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Course</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {studentsByTeacher
                          .filter(student =>
                            student.displayName?.toLowerCase().includes(studentsByTeacherSearchTerm.toLowerCase()) ||
                            student.email?.toLowerCase().includes(studentsByTeacherSearchTerm.toLowerCase())
                          )
                          .map((student) => (
                            <TableRow key={student.uid}>
                              <TableCell>{student.displayName}</TableCell>
                              <TableCell>{student.email}</TableCell>
                              <TableCell>{student.courseName}</TableCell>
                              <TableCell>
                                <div className="flex gap-2">
                                  <select
                                    value={studentAttendanceStatuses[student.uid] || "absent"}
                                    onChange={(e) => handleStudentAttendanceChange(student.uid, e.target.value as "present" | "absent" | "late" | "excused")}
                                    className="w-[120px] p-2 border border-gray-300 rounded-md"
                                  >
                                    <option value="present">Present</option>
                                    <option value="absent">Absent</option>
                                    <option value="late">Late</option>
                                    <option value="excused">Excused</option>
                                  </select>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                      // Navigate to attendance view for this student's course
                                      setSelectedCourse(student.courseId)
                                      setActiveTab("attendance")
                                    }}
                                  >
                                    <Eye className="h-4 w-4 mr-2" />
                                    View Attendance
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                    <div className="flex gap-2 mt-4">
                      <Button
                        onClick={async () => {
                          if (!attendanceDateForStudents || !user?.uid) {
                            toast({
                              title: "Error",
                              description: "Please ensure you are logged in.",
                              variant: "destructive",
                            })
                            return
                          }

                          try {
                            for (const student of studentsByTeacher) {
                              const status = studentAttendanceStatuses[student.uid] || "absent"
                              await recordAttendanceDelegate(student.uid, student.courseId, attendanceDateForStudents, status, user.uid)
                            }
                            toast({
                              title: "Success",
                              description: "Student attendance recorded successfully.",
                            })
                            // Clear attendance statuses after successful submission
                            setStudentAttendanceStatuses({})
                          } catch (error: any) {
                            toast({
                              title: "Error",
                              description: `Failed to record attendance: ${error.message}`,
                              variant: "destructive",
                            })
                          }
                        }}
                      >
                        Submit Student Attendance
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          // Switch to analytics tab to view attendance data
                          setActiveTab("analytics")
                        }}
                      >
                        View Attendance Records
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-8">
                    <p className="text-center text-muted-foreground">
                      No students found for this teacher.
                    </p>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {/* Course Attendance View - Similar to Admin */}
          {teacherViewAttendanceData && (
            <Card>
              <CardHeader>
                <CardTitle>Course Attendance Details</CardTitle>
                <CardDescription>
                  {teacherViewAttendanceData.course.name} - {teacherViewAttendanceData.overallStats.totalStudents} students
                </CardDescription>
              </CardHeader>
              <CardContent>
                {teacherViewLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Course Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">
                          {teacherViewAttendanceData.overallStats.presentCount}
                        </div>
                        <div className="text-sm text-green-700">Present</div>
                      </div>
                      <div className="text-center p-3 bg-red-50 rounded-lg">
                        <div className="text-2xl font-bold text-red-600">
                          {teacherViewAttendanceData.overallStats.absentCount}
                        </div>
                        <div className="text-sm text-red-700">Absent</div>
                      </div>
                      <div className="text-center p-3 bg-yellow-50 rounded-lg">
                        <div className="text-2xl font-bold text-yellow-600">
                          {teacherViewAttendanceData.overallStats.lateCount}
                        </div>
                        <div className="text-sm text-yellow-700">Late</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          {teacherViewAttendanceData.overallStats.averageAttendanceRate}%
                        </div>
                        <div className="text-sm text-blue-700">Avg Rate</div>
                      </div>
                    </div>

                    {/* Student List */}
                    <div className="rounded-lg border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-50">
                            <TableHead>Student</TableHead>
                            <TableHead>Total Records</TableHead>
                            <TableHead>Present</TableHead>
                            <TableHead>Absent</TableHead>
                            <TableHead>Late</TableHead>
                            <TableHead>Attendance Rate</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {teacherViewAttendanceData.attendanceData.map((item) => (
                            <TableRow key={item.student.uid} className="hover:bg-gray-50">
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarImage src={item.student.photoURL || ""} />
                                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs">
                                      {item.student.displayName?.charAt(0)?.toUpperCase()}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="font-medium text-sm">{item.student.displayName}</div>
                                    <div className="text-xs text-gray-500">{item.student.email}</div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">
                                  {item.attendanceStats.totalRecords}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                  {item.attendanceStats.presentCount}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <XCircle className="h-4 w-4 text-red-600" />
                                  {item.attendanceStats.absentCount}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Clock className="h-4 w-4 text-yellow-600" />
                                  {item.attendanceStats.lateCount}
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="text-lg font-semibold">
                                  {item.attendanceStats.attendanceRate}%
                                </div>
                              </TableCell>
                              <TableCell>
                                {item.attendanceStats.attendanceRate >= 90 ? (
                                  <Badge className="bg-green-100 text-green-800 border-green-200">Excellent</Badge>
                                ) : item.attendanceStats.attendanceRate >= 75 ? (
                                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">Good</Badge>
                                ) : item.attendanceStats.attendanceRate >= 60 ? (
                                  <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Average</Badge>
                                ) : (
                                  <Badge className="bg-red-100 text-red-800 border-red-200">Poor</Badge>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>


        <TabsContent value="analytics" className="space-y-4">
          {/* Add a section to view attendance records */}
          {selectedTeacherForStudents && (
            <Card>
              <CardHeader>
                <CardTitle>Attendance Records for {selectedTeacherProfile?.displayName || "Selected Teacher"}</CardTitle>
                <CardDescription>View teacher and student attendance records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Teacher Attendance Section */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Teacher Attendance</h4>
                    <div className="text-sm text-muted-foreground">
                      Teacher attendance records will be displayed here when available.
                    </div>
                  </div>

                  {/* Student Attendance Section */}
                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Student Attendance Records</h4>
                    <div className="text-sm text-muted-foreground">
                      Student attendance records for this teacher will be displayed here when available.
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Class Average</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics.length > 0 ? Math.round(analytics.reduce((sum, s) => sum + s.attendanceRate, 0) / analytics.length) : 0}%
                </div>
                <p className="text-xs text-muted-foreground">
                  Overall attendance rate
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">At Risk Students</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics.filter(s => s.status === "at-risk").length}
                </div>
                <p className="text-xs text-muted-foreground">
                  Students with less than 75% attendance
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {analytics.length > 0 ? analytics[0].totalClasses : 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  Recorded sessions
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Class Size</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{students.length}</div>
                <p className="text-xs text-muted-foreground">
                  Total students
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Individual Attendance Rates</CardTitle>
                <CardDescription>Attendance percentage for each student</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={attendanceRateChartConfig} className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendanceRateData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="attendanceRate" fill="var(--color-attendanceRate)" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Attendance Status Distribution</CardTitle>
                <CardDescription>Overall attendance status breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={statusChartConfig} className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Students Needing Attention</CardTitle>
              <CardDescription>Students with low attendance rates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analytics.filter(s => s.attendanceRate < 85).map(student => (
                  <div key={student.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${
                        student.status === "at-risk" ? "bg-red-500" : "bg-yellow-500"
                      }`} />
                      <div>
                        <p className="font-medium">{student.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {student.present} present, {student.absent} absent, {student.late} late
                        </p>
                      </div>
                    </div>
                    <Badge variant={student.status === "at-risk" ? "destructive" : "secondary"}>
                      {student.attendanceRate}%
                    </Badge>
                  </div>
                ))}
                {analytics.filter(s => s.attendanceRate < 85).length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    All students have good attendance rates! 🎉
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Reports & Corrections</CardTitle>
              <CardDescription>Track your submitted reports and correction requests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center text-muted-foreground py-8">
                <Flag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No recent reports or correction requests.</p>
                <p className="text-sm">Reports will appear here once submitted.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
        </div>
      </div>
    </div>
  )
}