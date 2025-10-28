"use client"

import { useState, useEffect } from "react"
import { 
  getAllTeachersForSelection, 
  getTeacherCoursesWithDetails, 
  getStudentAttendanceForCourse,
  getStudentAttendanceByDateRange
} from "@/app/actions/student-attendance-actions"
import type { UserProfile, Course, AttendanceRecord } from "@/types/user"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts"
import {
  Users,
  Search,
  Filter,
  Eye,
  BookOpen,
  GraduationCap,
  Building,
  TrendingUp,
  UserCheck,
  BarChart3,
  Calendar,
  Award,
  Target,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Download,
  RefreshCw
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"

type TeacherOption = {
  uid: string;
  displayName: string;
  email: string;
  schoolName?: string;
  departmentName?: string;
}

type CourseWithDetails = Course & {
  schoolName?: string;
  departmentName?: string;
  levelName?: string;
}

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
  course: CourseWithDetails;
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

export default function StudentAttendanceView() {
  const [teachers, setTeachers] = useState<TeacherOption[]>([])
  const [courses, setCourses] = useState<CourseWithDetails[]>([])
  const [attendanceData, setAttendanceData] = useState<AttendanceOverview | null>(null)
  const [filteredStudents, setFilteredStudents] = useState<StudentAttendanceData[]>([])
  
  const [loading, setLoading] = useState(true)
  const [coursesLoading, setCoursesLoading] = useState(false)
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  
  const [selectedTeacher, setSelectedTeacher] = useState<string>("")
  const [selectedCourse, setSelectedCourse] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedLevel, setSelectedLevel] = useState<string>("all")
  const [attendanceFilter, setAttendanceFilter] = useState<string>("all")
  const [uniqueLevels, setUniqueLevels] = useState<string[]>([])
  const [uniqueDepartments, setUniqueDepartments] = useState<string[]>([])
  
  const { toast } = useToast()

  useEffect(() => {
    fetchTeachers()
  }, [])

  useEffect(() => {
    if (selectedTeacher) {
      fetchTeacherCourses(selectedTeacher)
    } else {
      setCourses([])
      setSelectedCourse("")
    }
  }, [selectedTeacher])

  useEffect(() => {
    if (selectedCourse) {
      fetchAttendanceData(selectedCourse)
    } else {
      setAttendanceData(null)
    }
  }, [selectedCourse])

  useEffect(() => {
    filterStudents()
  }, [attendanceData, searchTerm, selectedDepartment, selectedLevel, attendanceFilter])

  useEffect(() => {
    if (courses.length > 0) {
      let filtered = courses

      if (selectedDepartment !== "all") {
        filtered = filtered.filter(course => course.departmentName === selectedDepartment)
      }

      if (selectedLevel !== "all") {
        filtered = filtered.filter(course => course.levelName === selectedLevel)
      }

      // Reset selected course if it's not in the filtered list
      if (selectedCourse && !filtered.some(course => course.id === selectedCourse)) {
        setSelectedCourse("")
      }
    }
  }, [courses, selectedDepartment, selectedLevel, selectedCourse])

  const fetchTeachers = async () => {
    setLoading(true)
    try {
      const teacherList = await getAllTeachersForSelection()
      setTeachers(teacherList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch teachers: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchTeacherCourses = async (teacherId: string) => {
    setCoursesLoading(true)
    try {
      const courseList = await getTeacherCoursesWithDetails(teacherId)
      setCourses(courseList)
      setSelectedCourse("")

      // Extract unique levels and departments
      const levels = Array.from(new Set(courseList.map(course => course.levelName).filter((level): level is string => level !== undefined)))
      const departments = Array.from(new Set(courseList.map(course => course.departmentName).filter((dept): dept is string => dept !== undefined)))
      setUniqueLevels(levels)
      setUniqueDepartments(departments)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch courses: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setCoursesLoading(false)
    }
  }

  const fetchAttendanceData = async (courseId: string) => {
    setAttendanceLoading(true)
    try {
      const data = await getStudentAttendanceForCourse(courseId)
      setAttendanceData(data)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch attendance data: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setAttendanceLoading(false)
    }
  }

  const filterStudents = () => {
    if (!attendanceData) {
      setFilteredStudents([])
      return
    }

    let filtered = attendanceData.attendanceData

    // Filter by search term (student name or email)
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.student.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.student.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by attendance rate
    if (attendanceFilter !== "all") {
      switch (attendanceFilter) {
        case "excellent":
          filtered = filtered.filter(item => item.attendanceStats.attendanceRate >= 90)
          break
        case "good":
          filtered = filtered.filter(item => item.attendanceStats.attendanceRate >= 75 && item.attendanceStats.attendanceRate < 90)
          break
        case "average":
          filtered = filtered.filter(item => item.attendanceStats.attendanceRate >= 60 && item.attendanceStats.attendanceRate < 75)
          break
        case "poor":
          filtered = filtered.filter(item => item.attendanceStats.attendanceRate < 60)
          break
      }
    }

    setFilteredStudents(filtered)
  }

  const getAttendanceStatusBadge = (rate: number) => {
    if (rate >= 90) return <Badge className="bg-green-100 text-green-800 border-green-200">Excellent</Badge>
    if (rate >= 75) return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Good</Badge>
    if (rate >= 60) return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Average</Badge>
    return <Badge className="bg-red-100 text-red-800 border-red-200">Poor</Badge>
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "present":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "absent":
        return <XCircle className="h-4 w-4 text-red-600" />
      case "late":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "excused":
        return <AlertCircle className="h-4 w-4 text-blue-600" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return <Badge className="bg-green-100 text-green-800 border-green-200">Present</Badge>
      case "absent":
        return <Badge className="bg-red-100 text-red-800 border-red-200">Absent</Badge>
      case "late":
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Late</Badge>
      case "excused":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Excused</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  // Prepare chart data
  const pieChartData = attendanceData ? [
    { name: 'Present', value: attendanceData.overallStats.presentCount, color: COLORS[0] },
    { name: 'Absent', value: attendanceData.overallStats.absentCount, color: COLORS[1] },
    { name: 'Late', value: attendanceData.overallStats.lateCount, color: COLORS[2] },
    { name: 'Excused', value: attendanceData.overallStats.excusedCount, color: COLORS[3] },
  ].filter(item => item.value > 0) : []

  // Filter courses based on selected department and level
  const filteredCourses = courses.filter(course => {
    if (selectedDepartment !== "all" && course.departmentName !== selectedDepartment) return false
    if (selectedLevel !== "all" && course.levelName !== selectedLevel) return false
    return true
  })

  const barChartData = filteredStudents.map(item => ({
    name: item.student.displayName.split(' ')[0],
    present: item.attendanceStats.presentCount,
    absent: item.attendanceStats.absentCount,
    late: item.attendanceStats.lateCount,
    excused: item.attendanceStats.excusedCount,
    rate: item.attendanceStats.attendanceRate
  }))

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Student Attendance</h2>
          <p className="text-gray-600">Please wait while we fetch the data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Student Attendance View</h2>
          <p className="text-gray-600">View student attendance records by teacher and course</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-2">
            <Users className="h-4 w-4" />
            {filteredStudents.length} Students
          </Badge>
          {attendanceData && (
            <Badge variant="outline" className="gap-2">
              <Target className="h-4 w-4" />
              {attendanceData.overallStats.averageAttendanceRate}% Avg Rate
            </Badge>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Selection & Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Select Teacher</Label>
              <select
                value={selectedTeacher}
                onChange={(e) => setSelectedTeacher(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Choose a teacher</option>
                {teachers.map((teacher) => (
                  <option key={teacher.uid} value={teacher.uid}>
                    {teacher.displayName} - {teacher.departmentName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Select Course</Label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                disabled={!selectedTeacher || coursesLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">{coursesLoading ? "Loading..." : "Choose a course"}</option>
                {filteredCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name} - {course.levelName} • {course.departmentName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Filter by Department</Label>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Departments</option>
                {uniqueDepartments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Filter by Level</Label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Levels</option>
                {uniqueLevels.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="search">Search Students</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  disabled={!attendanceData}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Filter by Attendance</Label>
              <Select value={attendanceFilter} onValueChange={setAttendanceFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All students" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Students</SelectItem>
                  <SelectItem value="excellent">Excellent (≥90%)</SelectItem>
                  <SelectItem value="good">Good (75-89%)</SelectItem>
                  <SelectItem value="average">Average (60-74%)</SelectItem>
                  <SelectItem value="poor">Poor (&lt;60%)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Course Information & Statistics */}
      {attendanceData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Course Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Course Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="font-medium text-lg">{attendanceData.course.name}</div>
                <div className="text-sm text-gray-500">{attendanceData.course.semester}</div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">{attendanceData.course.schoolName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">{attendanceData.course.departmentName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">{attendanceData.course.levelName}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Overall Statistics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Overall Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {attendanceData.overallStats.totalStudents}
                  </div>
                  <div className="text-sm text-gray-500">Total Students</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {attendanceData.overallStats.averageAttendanceRate}%
                  </div>
                  <div className="text-sm text-gray-500">Avg Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {attendanceData.overallStats.totalRecords}
                  </div>
                  <div className="text-sm text-gray-500">Total Records</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {attendanceData.overallStats.presentCount}
                  </div>
                  <div className="text-sm text-gray-500">Present</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Attendance Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      {attendanceData && (
        <Tabs defaultValue="table" className="space-y-4">
          <TabsList>
            <TabsTrigger value="table">Student Table</TabsTrigger>
            <TabsTrigger value="charts">Charts & Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="table">
            <Card>
              <CardHeader>
                <CardTitle>Student Attendance Records</CardTitle>
                <CardDescription>
                  Showing {filteredStudents.length} of {attendanceData.attendanceData.length} students
                </CardDescription>
              </CardHeader>
              <CardContent>
                {attendanceLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                ) : (
                  <div className="rounded-lg border overflow-hidden">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead>Student</TableHead>
                          <TableHead>Total Records</TableHead>
                          <TableHead>Present</TableHead>
                          <TableHead>Absent</TableHead>
                          <TableHead>Late</TableHead>
                          <TableHead>Excused</TableHead>
                          <TableHead>Attendance Rate</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredStudents.map((item) => (
                          <TableRow key={item.student.uid} className="hover:bg-gray-50">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10">
                                  <AvatarImage src={item.student.photoURL || ""} />
                                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                                    {item.student.displayName?.charAt(0)?.toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <div className="font-medium">{item.student.displayName}</div>
                                  <div className="text-sm text-gray-500">{item.student.email}</div>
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
                              <div className="flex items-center gap-2">
                                <AlertCircle className="h-4 w-4 text-blue-600" />
                                {item.attendanceStats.excusedCount}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-lg font-semibold">
                                {item.attendanceStats.attendanceRate}%
                              </div>
                            </TableCell>
                            <TableCell>
                              {getAttendanceStatusBadge(item.attendanceStats.attendanceRate)}
                            </TableCell>
                            <TableCell>
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="sm" className="gap-2">
                                    <Eye className="h-4 w-4" />
                                    View Details
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2">
                                      <UserCheck className="h-5 w-5" />
                                      {item.student.displayName} - Attendance Details
                                    </DialogTitle>
                                    <DialogDescription>
                                      Detailed attendance records for {attendanceData.course.name}
                                    </DialogDescription>
                                  </DialogHeader>
                                  
                                  <div className="space-y-4">
                                    {/* Student Stats Summary */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                      <div className="text-center p-3 bg-green-50 rounded-lg">
                                        <div className="text-2xl font-bold text-green-600">
                                          {item.attendanceStats.presentCount}
                                        </div>
                                        <div className="text-sm text-green-700">Present</div>
                                      </div>
                                      <div className="text-center p-3 bg-red-50 rounded-lg">
                                        <div className="text-2xl font-bold text-red-600">
                                          {item.attendanceStats.absentCount}
                                        </div>
                                        <div className="text-sm text-red-700">Absent</div>
                                      </div>
                                      <div className="text-center p-3 bg-yellow-50 rounded-lg">
                                        <div className="text-2xl font-bold text-yellow-600">
                                          {item.attendanceStats.lateCount}
                                        </div>
                                        <div className="text-sm text-yellow-700">Late</div>
                                      </div>
                                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                                        <div className="text-2xl font-bold text-blue-600">
                                          {item.attendanceStats.excusedCount}
                                        </div>
                                        <div className="text-sm text-blue-700">Excused</div>
                                      </div>
                                    </div>

                                    {/* Recent Attendance Records */}
                                    <div>
                                      <h4 className="font-semibold mb-3">Recent Attendance Records</h4>
                                      <div className="max-h-64 overflow-y-auto">
                                        <Table>
                                          <TableHeader>
                                            <TableRow>
                                              <TableHead>Date</TableHead>
                                              <TableHead>Status</TableHead>
                                              <TableHead>Recorded By</TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {item.attendanceRecords.slice(0, 10).map((record) => (
                                              <TableRow key={record.id}>
                                                <TableCell>
                                                  {record.date.toLocaleDateString()}
                                                </TableCell>
                                                <TableCell>
                                                  {getStatusBadge(record.status)}
                                                </TableCell>
                                                <TableCell className="text-sm text-gray-500">
                                                  {record.recordedBy}
                                                </TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      </div>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {filteredStudents.length === 0 && attendanceData && !attendanceLoading && (
                  <div className="text-center py-12">
                    <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Found</h3>
                    <p className="text-gray-600">
                      {searchTerm || attendanceFilter !== "all"
                        ? "Try adjusting your filters to see more results."
                        : "No students are enrolled in this course yet."}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="charts">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Student Attendance Bar Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Student Attendance Comparison</CardTitle>
                  <CardDescription>
                    Compare attendance records across students
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ChartContainer config={chartConfig}>
                      <BarChart data={barChartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                          dataKey="name"
                          tickLine={false}
                          tickMargin={10}
                          axisLine={false}
                        />
                        <YAxis />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar dataKey="present" fill="var(--color-present)" radius={4} />
                        <Bar dataKey="absent" fill="var(--color-absent)" radius={4} />
                        <Bar dataKey="late" fill="var(--color-late)" radius={4} />
                        <Bar dataKey="excused" fill="var(--color-excused)" radius={4} />
                      </BarChart>
                    </ChartContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Attendance Rate Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Attendance Rate Distribution</CardTitle>
                  <CardDescription>
                    Distribution of student attendance rates
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={barChartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <ChartTooltip 
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-white p-3 border rounded-lg shadow-lg">
                                  <p className="font-medium">{label}</p>
                                  <p className="text-blue-600">
                                    Attendance Rate: {payload[0]?.payload?.rate}%
                                  </p>
                                </div>
                              )
                            }
                            return null
                          }}
                        />
                        <Bar dataKey="rate" fill="#8884d8" radius={4} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {!selectedTeacher && (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Teacher</h3>
            <p className="text-gray-600">
              Choose a teacher from the dropdown above to view their courses and student attendance.
            </p>
          </CardContent>
        </Card>
      )}

      {selectedTeacher && !selectedCourse && (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Course</h3>
            <p className="text-gray-600">
              Choose a course from the dropdown above to view student attendance records.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}