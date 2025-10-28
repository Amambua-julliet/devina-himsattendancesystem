"use client"

import { useState, useEffect } from "react"
import {
  getAllCoursesForMonitor,
  getStudentsInCourseForMonitor,
  getCourseAttendanceRecordsMonitor,
  getTeacherAttendanceRecordsMonitor,
  getAllTeachersForMonitor,
} from "@/app/actions/monitor-actions"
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
  Shield,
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

type MonitorAttendanceData = {
  course: Course;
  attendanceRecords: AttendanceRecord[];
  teacherAttendanceRecord?: TeacherAttendanceRecord;
  stats: {
    totalRecords: number;
    presentCount: number;
    absentCount: number;
    lateCount: number;
    excusedCount: number;
    recordedByMonitor: boolean;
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

export default function MonitorRecordsView() {
  const [courses, setCourses] = useState<Course[]>([])
  const [monitorAttendanceData, setMonitorAttendanceData] = useState<MonitorAttendanceData[]>([])
  const [filteredCourses, setFilteredCourses] = useState<MonitorAttendanceData[]>([])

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
    fetchCourses()
  }, [])

  useEffect(() => {
    if (courses.length > 0) {
      fetchMonitorAttendanceData()
    }
  }, [courses])

  useEffect(() => {
    filterCourses()
  }, [monitorAttendanceData, searchTerm, selectedDepartment, selectedLevel, attendanceFilter])

  const fetchCourses = async () => {
    setLoading(true)
    try {
      const courseList = await getAllCoursesForMonitor()

      // Extract unique departments and levels
      const departments = Array.from(new Set(courseList.map(course => course.departmentName).filter((dept): dept is string => dept !== undefined)))
      const levels = Array.from(new Set(courseList.map(course => course.levelName).filter((level): level is string => level !== undefined)))
      setUniqueDepartments(departments)
      setUniqueLevels(levels)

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

  const fetchMonitorAttendanceData = async () => {
    setAttendanceLoading(true)
    try {
      const attendancePromises = courses.map(async (course) => {
        try {
          // Get attendance records for today (monitor records)
          const today = new Date()
          const records = await getCourseAttendanceRecordsMonitor(course.id, today)

          // Get teacher attendance for today
          const teacherRecords = await getTeacherAttendanceRecordsMonitor(today)
          const teacherRecord = teacherRecords.find(r => r.courseId === course.id)

          const stats = {
            totalRecords: records.length,
            presentCount: records.filter(r => r.status === "present").length,
            absentCount: records.filter(r => r.status === "absent").length,
            lateCount: records.filter(r => r.status === "late").length,
            excusedCount: records.filter(r => r.status === "excused").length,
            recordedByMonitor: records.length > 0 // Assuming monitor records exist
          }

          return {
            course,
            attendanceRecords: records,
            teacherAttendanceRecord: teacherRecord,
            stats
          }
        } catch (error) {
          console.error(`Error fetching attendance for course ${course.id}:`, error)
          return {
            course,
            attendanceRecords: [],
            stats: {
              totalRecords: 0,
              presentCount: 0,
              absentCount: 0,
              lateCount: 0,
              excusedCount: 0,
              recordedByMonitor: false
            }
          }
        }
      })

      const attendanceResults = await Promise.all(attendancePromises)
      setMonitorAttendanceData(attendanceResults)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch monitor attendance: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setAttendanceLoading(false)
    }
  }

  const filterCourses = () => {
    if (!monitorAttendanceData) {
      setFilteredCourses([])
      return
    }

    let filtered = monitorAttendanceData

    // Filter by search term (course name)
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.course.departmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.course.levelName?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by department
    if (selectedDepartment !== "all") {
      filtered = filtered.filter(item => item.course.departmentName === selectedDepartment)
    }

    // Filter by level
    if (selectedLevel !== "all") {
      filtered = filtered.filter(item => item.course.levelName === selectedLevel)
    }

    // Filter by attendance records
    if (attendanceFilter !== "all") {
      switch (attendanceFilter) {
        case "recorded":
          filtered = filtered.filter(item => item.stats.recordedByMonitor)
          break
        case "not-recorded":
          filtered = filtered.filter(item => !item.stats.recordedByMonitor)
          break
      }
    }

    setFilteredCourses(filtered)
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
  const overallStats = filteredCourses.reduce((acc, item) => ({
    totalCourses: acc.totalCourses + 1,
    totalRecords: acc.totalRecords + item.stats.totalRecords,
    presentCount: acc.presentCount + item.stats.presentCount,
    absentCount: acc.absentCount + item.stats.absentCount,
    lateCount: acc.lateCount + item.stats.lateCount,
    coursesWithRecords: acc.coursesWithRecords + (item.stats.recordedByMonitor ? 1 : 0)
  }), { totalCourses: 0, totalRecords: 0, presentCount: 0, absentCount: 0, lateCount: 0, coursesWithRecords: 0 })

  const pieChartData = [
    { name: 'Present', value: overallStats.presentCount, color: COLORS[0] },
    { name: 'Absent', value: overallStats.absentCount, color: COLORS[1] },
    { name: 'Late', value: overallStats.lateCount, color: COLORS[2] },
  ].filter(item => item.value > 0)

  const barChartData = filteredCourses.map(item => ({
    name: item.course.name.split(' ')[0],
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
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Monitor Records</h2>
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
          <h2 className="text-2xl font-bold text-gray-900">Monitor Records</h2>
          <p className="text-gray-600">Attendance records taken directly by attendance monitors</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-2">
            <BookOpen className="h-4 w-4" />
            {filteredCourses.length} Courses
          </Badge>
          <Badge variant="outline" className="gap-2">
            <Shield className="h-4 w-4" />
            {overallStats.coursesWithRecords} With Records
          </Badge>
          <Badge variant="outline" className="gap-2">
            <Target className="h-4 w-4" />
            {overallStats.totalRecords} Total Records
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
              <Label htmlFor="search">Search Courses</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by course name..."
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
                  <SelectValue placeholder="All courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  <SelectItem value="recorded">Has Monitor Records</SelectItem>
                  <SelectItem value="not-recorded">No Monitor Records</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Overall Statistics */}
      {filteredCourses.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Courses Monitored</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.totalCourses}</div>
              <p className="text-xs text-muted-foreground">
                Total courses available
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Monitor Sessions</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.coursesWithRecords}</div>
              <p className="text-xs text-muted-foreground">
                Courses with monitor records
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
                Attendance records taken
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
        </div>
      )}

      {/* Main Content */}
      <Tabs defaultValue="courses" className="space-y-4">
        <TabsList>
          <TabsTrigger value="courses">Course Records</TabsTrigger>
          <TabsTrigger value="charts">Charts & Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="courses">
          <Card>
            <CardHeader>
              <CardTitle>Monitor Attendance Records</CardTitle>
              <CardDescription>
                Showing {filteredCourses.length} of {monitorAttendanceData.length} courses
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
                        <TableHead>Course</TableHead>
                        <TableHead>Monitor Records</TableHead>
                        <TableHead>Present</TableHead>
                        <TableHead>Absent</TableHead>
                        <TableHead>Late</TableHead>
                        <TableHead>Present Rate</TableHead>
                        <TableHead>Teacher Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredCourses.map((item) => (
                        <TableRow key={item.course.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div>
                              <div className="font-medium">{item.course.name}</div>
                              <div className="text-sm text-gray-500">{item.course.departmentName} • {item.course.levelName}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={item.stats.recordedByMonitor ? "default" : "outline"}>
                              {item.stats.recordedByMonitor ? "Yes" : "No"}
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
                            {item.teacherAttendanceRecord ? (
                              <Badge variant={
                                item.teacherAttendanceRecord.status === "present" ? "default" :
                                item.teacherAttendanceRecord.status === "absent" ? "destructive" :
                                item.teacherAttendanceRecord.status === "late" ? "secondary" : "outline"
                              }>
                                {item.teacherAttendanceRecord.status}
                              </Badge>
                            ) : (
                              <Badge variant="outline">Not Recorded</Badge>
                            )}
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
                                    <Shield className="h-5 w-5" />
                                    {item.course.name} - Monitor Records
                                  </DialogTitle>
                                  <DialogDescription>
                                    Detailed attendance records taken by attendance monitor
                                  </DialogDescription>
                                </DialogHeader>

                                <div className="space-y-4">
                                  {/* Course Stats Summary */}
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

                                  {/* Teacher Attendance */}
                                  {item.teacherAttendanceRecord && (
                                    <div className="border rounded-lg p-4">
                                      <h4 className="font-semibold mb-2">Teacher Attendance</h4>
                                      <div className="flex items-center gap-3">
                                        <Badge variant={
                                          item.teacherAttendanceRecord.status === "present" ? "default" :
                                          item.teacherAttendanceRecord.status === "absent" ? "destructive" :
                                          item.teacherAttendanceRecord.status === "late" ? "secondary" : "outline"
                                        }>
                                          {item.teacherAttendanceRecord.status}
                                        </Badge>
                                        <span className="text-sm text-gray-500">
                                          Recorded on {new Date(item.teacherAttendanceRecord.createdAt).toLocaleDateString()} at {new Date(item.teacherAttendanceRecord.createdAt).toLocaleTimeString()}
                                        </span>
                                      </div>
                                    </div>
                                  )}

                                  {/* Recent Attendance Records */}
                                  <div>
                                    <h4 className="font-semibold mb-3">Student Attendance Records</h4>
                                    <div className="max-h-64 overflow-y-auto">
                                      <Table>
                                        <TableHeader>
                                          <TableRow>
                                            <TableHead>Student</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Recorded By</TableHead>
                                            <TableHead>Time</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {item.attendanceRecords.slice(0, 20).map((record) => (
                                            <TableRow key={record.id}>
                                              <TableCell className="text-sm">
                                                Student ID: {record.studentId.slice(-8)}
                                              </TableCell>
                                              <TableCell>
                                                {getStatusBadge(record.status)}
                                              </TableCell>
                                              <TableCell className="text-sm text-gray-500">
                                                {record.recordedBy === "monitor" ? "Monitor" : record.recordedBy}
                                              </TableCell>
                                              <TableCell className="text-sm text-gray-500">
                                                {new Date(record.createdAt).toLocaleTimeString()}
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

              {filteredCourses.length === 0 && monitorAttendanceData && !attendanceLoading && (
                <div className="text-center py-12">
                  <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Courses Found</h3>
                  <p className="text-gray-600">
                    {searchTerm || selectedDepartment !== "all" || selectedLevel !== "all" || attendanceFilter !== "all"
                      ? "Try adjusting your filters to see more results."
                      : "No courses have monitor attendance records yet."}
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
                  Overall attendance status breakdown for monitor records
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

            {/* Course Attendance Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Course Attendance Comparison</CardTitle>
                <CardDescription>
                  Compare attendance records across courses monitored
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