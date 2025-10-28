"use client"

import { useState, useEffect } from "react"
import {
  getAllTeachersForSelection,
  getTeacherCoursesWithDetails,
  getStudentAttendanceForCourse,
  getStudentAttendanceByDateRange
} from "@/app/actions/student-attendance-actions"
import { getTeacherAttendanceRecords } from "@/app/actions/teacher-actions"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebase-config"
import type { UserProfile, Course, AttendanceRecord, TeacherAttendanceRecord } from "@/types/user"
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
  RefreshCw,
  User,
  UserCog
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { format } from "date-fns"

type TeacherAttendanceByDelegate = {
  teacher: UserProfile;
  attendanceRecords: TeacherAttendanceRecord[];
  stats: {
    totalRecords: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    recordedByDelegates: number;
  };
}

type StudentAttendanceByDelegate = {
  student: UserProfile;
  attendanceRecords: AttendanceRecord[];
  stats: {
    totalRecords: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
    recordedByDelegates: number;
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
} satisfies ChartConfig

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

export default function CDTeacherAttendance() {
  const [teachers, setTeachers] = useState<UserProfile[]>([])
  const [students, setStudents] = useState<UserProfile[]>([])
  const [teacherAttendanceData, setTeacherAttendanceData] = useState<TeacherAttendanceByDelegate[]>([])
  const [studentAttendanceData, setStudentAttendanceData] = useState<StudentAttendanceByDelegate[]>([])
  const [filteredTeachers, setFilteredTeachers] = useState<TeacherAttendanceByDelegate[]>([])
  const [filteredStudents, setFilteredStudents] = useState<StudentAttendanceByDelegate[]>([])

  const [loading, setLoading] = useState(true)
  const [attendanceLoading, setAttendanceLoading] = useState(false)

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedLevel, setSelectedLevel] = useState<string>("all")
  const [attendanceFilter, setAttendanceFilter] = useState<string>("all")
  const [uniqueDepartments, setUniqueDepartments] = useState<string[]>([])
  const [uniqueLevels, setUniqueLevels] = useState<string[]>([])

  const { toast } = useToast()

  useEffect(() => {
    fetchTeachers()
  }, [])

  useEffect(() => {
    if (teachers.length > 0) {
      fetchDelegateTeacherAttendance()
      fetchDelegateStudentAttendance()
    }
  }, [teachers])

  useEffect(() => {
    filterTeachers()
    filterStudents()
  }, [teacherAttendanceData, studentAttendanceData, searchTerm, selectedDepartment, selectedLevel, attendanceFilter])

  const fetchTeachers = async () => {
    setLoading(true)
    try {
      const teacherList = await getAllTeachersForSelection()
      setTeachers(teacherList)

      // Extract unique departments and levels
      const departments = Array.from(new Set(teacherList.map(teacher => teacher.departmentName).filter((dept): dept is string => dept !== undefined)))
      const levels = Array.from(new Set(teacherList.map(teacher => teacher.levelName).filter((level): level is string => level !== undefined)))
      setUniqueDepartments(departments)
      setUniqueLevels(levels)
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

  const fetchDelegateTeacherAttendance = async () => {
    setAttendanceLoading(true)
    try {
      const attendancePromises = teachers.map(async (teacher) => {
        try {
          // Get all teacher attendance records for this teacher
          const q = query(collection(db, "teacher_attendance"), where("teacherId", "==", teacher.uid))
          const snapshot = await getDocs(q)
          const records = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
            date: doc.data().date?.toDate() || new Date(),
            arrivalTime: doc.data().arrivalTime?.toDate() || new Date(),
            createdAt: doc.data().createdAt?.toDate() || new Date(),
            updatedAt: doc.data().updatedAt?.toDate() || new Date(),
          })) as TeacherAttendanceRecord[]

          const stats = {
            totalRecords: records.length,
            presentCount: records.filter((r: TeacherAttendanceRecord) => r.status === "present").length,
            absentCount: records.filter((r: TeacherAttendanceRecord) => r.status === "absent").length,
            lateCount: records.filter((r: TeacherAttendanceRecord) => r.status === "late").length,
            recordedByDelegates: records.length // All records are by delegates
          }

          return {
            teacher,
            attendanceRecords: records,
            stats
          }
        } catch (error) {
          console.error(`Error fetching attendance for teacher ${teacher.uid}:`, error)
          return {
            teacher,
            attendanceRecords: [],
            stats: {
              totalRecords: 0,
              presentCount: 0,
              absentCount: 0,
              lateCount: 0,
              recordedByDelegates: 0
            }
          }
        }
      })

      const attendanceResults = await Promise.all(attendancePromises)
      setTeacherAttendanceData(attendanceResults)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch teacher attendance: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setAttendanceLoading(false)
    }
  }

  const fetchDelegateStudentAttendance = async () => {
    try {
      // Get all students who have attendance records recorded by delegates
      // This is a simplified approach - in a real implementation, you'd need to query attendance records
      // and group by student, then get student details
      const studentAttendancePromises = students.map(async (student) => {
        try {
          // For now, we'll create mock data since we don't have a specific function to get delegate-recorded student attendance
          // In a real implementation, you'd query the attendance collection where recordedBy contains delegate IDs
          const records: AttendanceRecord[] = [] // This would be fetched from database

          const stats = {
            totalRecords: records.length,
            presentCount: records.filter(r => r.status === "present").length,
            absentCount: records.filter(r => r.status === "absent").length,
            lateCount: records.filter(r => r.status === "late").length,
            excusedCount: records.filter(r => r.status === "excused").length,
            recordedByDelegates: records.length
          }

          return {
            student,
            attendanceRecords: records,
            stats
          }
        } catch (error) {
          console.error(`Error fetching attendance for student ${student.uid}:`, error)
          return {
            student,
            attendanceRecords: [],
            stats: {
              totalRecords: 0,
              presentCount: 0,
              absentCount: 0,
              lateCount: 0,
              excusedCount: 0,
              recordedByDelegates: 0
            }
          }
        }
      })

      const studentAttendanceResults = await Promise.all(studentAttendancePromises)
      setStudentAttendanceData(studentAttendanceResults)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch student attendance: ${error.message}`,
        variant: "destructive",
      })
    }
  }

  const filterTeachers = () => {
    if (!teacherAttendanceData) {
      setFilteredTeachers([])
      return
    }

    let filtered = teacherAttendanceData

    // Filter by search term (teacher name or email)
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.teacher.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by department
    if (selectedDepartment !== "all") {
      filtered = filtered.filter(item => item.teacher.departmentName === selectedDepartment)
    }

    // Filter by level
    if (selectedLevel !== "all") {
      filtered = filtered.filter(item => item.teacher.levelName === selectedLevel)
    }

    // Filter by attendance records
    if (attendanceFilter !== "all") {
      switch (attendanceFilter) {
        case "recorded":
          filtered = filtered.filter(item => item.stats.recordedByDelegates > 0)
          break
        case "not-recorded":
          filtered = filtered.filter(item => item.stats.recordedByDelegates === 0)
          break
      }
    }

    setFilteredTeachers(filtered)
  }

  const filterStudents = () => {
    if (!studentAttendanceData) {
      setFilteredStudents([])
      return
    }

    let filtered = studentAttendanceData

    // Filter by search term (student name or email)
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.student.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.student.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by attendance records
    if (attendanceFilter !== "all") {
      switch (attendanceFilter) {
        case "recorded":
          filtered = filtered.filter(item => item.stats.recordedByDelegates > 0)
          break
        case "not-recorded":
          filtered = filtered.filter(item => item.stats.recordedByDelegates === 0)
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
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  // Prepare chart data
  const overallStats = filteredTeachers.reduce((acc, item) => ({
    totalTeachers: acc.totalTeachers + 1,
    totalRecords: acc.totalRecords + item.stats.totalRecords,
    presentCount: acc.presentCount + item.stats.presentCount,
    absentCount: acc.absentCount + item.stats.absentCount,
    lateCount: acc.lateCount + item.stats.lateCount,
  }), { totalTeachers: 0, totalRecords: 0, presentCount: 0, absentCount: 0, lateCount: 0 })

  const pieChartData = [
    { name: 'Present', value: overallStats.presentCount, color: COLORS[0] },
    { name: 'Absent', value: overallStats.absentCount, color: COLORS[1] },
    { name: 'Late', value: overallStats.lateCount, color: COLORS[2] },
  ].filter(item => item.value > 0)

  const barChartData = filteredTeachers.map(item => ({
    name: item.teacher.displayName.split(' ')[0],
    present: item.stats.presentCount,
    absent: item.stats.absentCount,
    late: item.stats.lateCount,
    total: item.stats.totalRecords
  }))

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Teacher Attendance</h2>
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
          <h2 className="text-2xl font-bold text-gray-900">CD Attendance</h2>
          <p className="text-gray-600">Attendance records recorded by class delegates</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-2">
            <UserCog className="h-4 w-4" />
            {filteredTeachers.length} Teachers
          </Badge>
          <Badge variant="outline" className="gap-2">
            <Users className="h-4 w-4" />
            {filteredStudents.length} Students
          </Badge>
          <Badge variant="outline" className="gap-2">
            <Target className="h-4 w-4" />
            {overallStats.totalRecords} Records
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search Teachers</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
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
              <Label>Filter by Records</Label>
              <Select value={attendanceFilter} onValueChange={setAttendanceFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All teachers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Teachers</SelectItem>
                  <SelectItem value="recorded">Has Records</SelectItem>
                  <SelectItem value="not-recorded">No Records</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overall Statistics */}
      {filteredTeachers.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Teachers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.totalTeachers}</div>
              <p className="text-xs text-muted-foreground">
                With attendance records
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Records</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.totalRecords}</div>
              <p className="text-xs text-muted-foreground">
                Recorded by delegates
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Present Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {overallStats.totalRecords > 0 ? Math.round((overallStats.presentCount / overallStats.totalRecords) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                {overallStats.presentCount} present records
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Records/Teacher</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {overallStats.totalTeachers > 0 ? Math.round(overallStats.totalRecords / overallStats.totalTeachers) : 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Per teacher
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="teachers">Teachers</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="charts">Charts & Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="teachers">
          <Card>
            <CardHeader>
              <CardTitle>Teacher Attendance Records</CardTitle>
              <CardDescription>
                Showing {filteredTeachers.length} of {teacherAttendanceData.length} teachers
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
                        <TableHead>Teacher</TableHead>
                        <TableHead>Total Records</TableHead>
                        <TableHead>Present</TableHead>
                        <TableHead>Absent</TableHead>
                        <TableHead>Late</TableHead>
                        <TableHead>Present Rate</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTeachers.map((item) => (
                        <TableRow key={item.teacher.uid} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={item.teacher.photoURL || ""} />
                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                                  {item.teacher.displayName?.charAt(0)?.toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{item.teacher.displayName}</div>
                                <div className="text-sm text-gray-500">{item.teacher.email}</div>
                                <div className="text-xs text-gray-400">{item.teacher.departmentName}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {item.stats.totalRecords}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-600" />
                              {item.stats.presentCount}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <XCircle className="h-4 w-4 text-red-600" />
                              {item.stats.absentCount}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-yellow-600" />
                              {item.stats.lateCount}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-lg font-semibold">
                              {item.stats.totalRecords > 0 ? Math.round((item.stats.presentCount / item.stats.totalRecords) * 100) : 0}%
                            </div>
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
                                    <User className="h-5 w-5" />
                                    {item.teacher.displayName} - Attendance Details
                                  </DialogTitle>
                                  <DialogDescription>
                                    Teacher attendance records recorded by class delegates
                                  </DialogDescription>
                                </DialogHeader>

                                <div className="space-y-4">
                                  {/* Teacher Stats Summary */}
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-3 bg-green-50 rounded-lg">
                                      <div className="text-2xl font-bold text-green-600">
                                        {item.stats.presentCount}
                                      </div>
                                      <div className="text-sm text-green-700">Present</div>
                                    </div>
                                    <div className="text-center p-3 bg-red-50 rounded-lg">
                                      <div className="text-2xl font-bold text-red-600">
                                        {item.stats.absentCount}
                                      </div>
                                      <div className="text-sm text-red-700">Absent</div>
                                    </div>
                                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                                      <div className="text-2xl font-bold text-yellow-600">
                                        {item.stats.lateCount}
                                      </div>
                                      <div className="text-sm text-yellow-700">Late</div>
                                    </div>
                                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                                      <div className="text-2xl font-bold text-blue-600">
                                        {item.stats.totalRecords}
                                      </div>
                                      <div className="text-sm text-blue-700">Total Records</div>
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
                                            <TableHead>Course</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {item.attendanceRecords.slice(0, 20).map((record) => (
                                            <TableRow key={record.id}>
                                              <TableCell>
                                                {record.date.toLocaleDateString()}
                                              </TableCell>
                                              <TableCell>
                                                {getStatusBadge(record.status)}
                                              </TableCell>
                                              <TableCell className="text-sm text-gray-500">
                                                {record.recordedBy || "Delegate"}
                                              </TableCell>
                                              <TableCell className="text-sm text-gray-500">
                                                {record.courseId ? "Course Recorded" : "General"}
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

              {filteredTeachers.length === 0 && teacherAttendanceData && !attendanceLoading && (
                <div className="text-center py-12">
                  <UserCog className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Teachers Found</h3>
                  <p className="text-gray-600">
                    {searchTerm || selectedDepartment !== "all" || selectedLevel !== "all" || attendanceFilter !== "all"
                      ? "Try adjusting your filters to see more results."
                      : "No teachers have attendance records recorded by delegates yet."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overview">
          <div className="space-y-6">
            {/* Teacher Attendance Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCog className="h-5 w-5" />
                  Teacher Attendance by Class Delegates
                </CardTitle>
                <CardDescription>
                  Recent teacher attendance records recorded by class delegates
                </CardDescription>
              </CardHeader>
              <CardContent>
                {teacherAttendanceData.length > 0 ? (
                  <div className="space-y-4">
                    {teacherAttendanceData.slice(0, 5).map((item) => (
                      <div key={item.teacher.uid} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={item.teacher.photoURL || ""} />
                            <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                              {item.teacher.displayName?.charAt(0)?.toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{item.teacher.displayName}</div>
                            <div className="text-sm text-gray-500">{item.teacher.email}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {item.stats.totalRecords} record{item.stats.totalRecords !== 1 ? 's' : ''}
                          </div>
                          <div className="text-xs text-gray-500">
                            {item.stats.presentCount} present, {item.stats.absentCount} absent, {item.stats.lateCount} late
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <UserCog className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No teacher attendance records yet</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Student Attendance Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Student Attendance by Class Delegates
                </CardTitle>
                <CardDescription>
                  Recent student attendance records recorded by class delegates
                </CardDescription>
              </CardHeader>
              <CardContent>
                {studentAttendanceData.length > 0 ? (
                  <div className="space-y-4">
                    {studentAttendanceData.slice(0, 5).map((item) => (
                      <div key={item.student.uid} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={item.student.photoURL || ""} />
                            <AvatarFallback className="bg-gradient-to-br from-green-500 to-teal-600 text-white">
                              {item.student.displayName?.charAt(0)?.toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{item.student.displayName}</div>
                            <div className="text-sm text-gray-500">{item.student.email}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium">
                            {item.stats.totalRecords} record{item.stats.totalRecords !== 1 ? 's' : ''}
                          </div>
                          <div className="text-xs text-gray-500">
                            {item.stats.presentCount} present, {item.stats.absentCount} absent, {item.stats.lateCount} late
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No student attendance records yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle>Student Attendance Records</CardTitle>
              <CardDescription>
                Showing {filteredStudents.length} of {studentAttendanceData.length} students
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
                              {item.stats.totalRecords}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-600" />
                              {item.stats.presentCount}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <XCircle className="h-4 w-4 text-red-600" />
                              {item.stats.absentCount}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-yellow-600" />
                              {item.stats.lateCount}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <AlertCircle className="h-4 w-4 text-blue-600" />
                              {item.stats.excusedCount}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-lg font-semibold">
                              {item.stats.totalRecords > 0 ? Math.round((item.stats.presentCount / item.stats.totalRecords) * 100) : 0}%
                            </div>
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
                                    <User className="h-5 w-5" />
                                    {item.student.displayName} - Attendance Details
                                  </DialogTitle>
                                  <DialogDescription>
                                    Student attendance records recorded by class delegates
                                  </DialogDescription>
                                </DialogHeader>

                                <div className="space-y-4">
                                  {/* Student Stats Summary */}
                                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    <div className="text-center p-3 bg-green-50 rounded-lg">
                                      <div className="text-2xl font-bold text-green-600">
                                        {item.stats.presentCount}
                                      </div>
                                      <div className="text-sm text-green-700">Present</div>
                                    </div>
                                    <div className="text-center p-3 bg-red-50 rounded-lg">
                                      <div className="text-2xl font-bold text-red-600">
                                        {item.stats.absentCount}
                                      </div>
                                      <div className="text-sm text-red-700">Absent</div>
                                    </div>
                                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                                      <div className="text-2xl font-bold text-yellow-600">
                                        {item.stats.lateCount}
                                      </div>
                                      <div className="text-sm text-yellow-700">Late</div>
                                    </div>
                                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                                      <div className="text-2xl font-bold text-blue-600">
                                        {item.stats.excusedCount}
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
                                            <TableHead>Course</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {item.attendanceRecords.slice(0, 20).map((record) => (
                                            <TableRow key={record.id}>
                                              <TableCell>
                                                {record.date.toLocaleDateString()}
                                              </TableCell>
                                              <TableCell>
                                                {getStatusBadge(record.status)}
                                              </TableCell>
                                              <TableCell className="text-sm text-gray-500">
                                                {record.recordedBy || "Delegate"}
                                              </TableCell>
                                              <TableCell className="text-sm text-gray-500">
                                                {record.courseId ? "Course Recorded" : "General"}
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

              {filteredStudents.length === 0 && studentAttendanceData && !attendanceLoading && (
                <div className="text-center py-12">
                  <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Found</h3>
                  <p className="text-gray-600">
                    {searchTerm || attendanceFilter !== "all"
                      ? "Try adjusting your filters to see more results."
                      : "No students have attendance records recorded by delegates yet."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="charts">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Attendance Status Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Attendance Status Distribution</CardTitle>
                <CardDescription>
                  Overall attendance status breakdown for all teachers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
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

            {/* Teacher Attendance Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Teacher Attendance Comparison</CardTitle>
                <CardDescription>
                  Compare attendance records across teachers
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
                    </BarChart>
                  </ChartContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}