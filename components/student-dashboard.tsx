"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { logoutUser, getCurrentUserProfile } from "@/lib/firebase-auth"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { getAttendanceRecordsByStudent, getCourseById } from "@/lib/firebase-firestore"
import type { AttendanceRecord, Course, UserProfile } from "@/types/user"
import { calculateAttendancePercentage } from "@/lib/attendance-utils"
import { Progress } from "@/components/ui/progress"
import {
  Loader2,
  User,
  BookOpen,
  Calendar,
  TrendingUp,
  Award,
  AlertTriangle,
  CheckCircle,
  Clock,
  LogOut,
  BarChart3,
  FileText,
  Target,
  GraduationCap
} from "lucide-react"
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

export default function StudentDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("overview")
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  const formatDateToYYYYMMDD = (date: Date) => {
    return date.toISOString().split('T')[0]
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const fetchUserAndData = async () => {
      setLoading(true)
      setError(null)
      try {
        const user = await getCurrentUserProfile()
        if (user && user.role === "student") {
          setCurrentUser(user)
          const fetchedRecords = await getAttendanceRecordsByStudent(user.uid)
          setAttendanceRecords(fetchedRecords)

          // Fetch course details for each record
          const courseIds = [...new Set(fetchedRecords.map((rec) => rec.courseId))]
          const fetchedCourses = await Promise.all(courseIds.map((id) => getCourseById(id)))
          setCourses(fetchedCourses.filter(Boolean) as Course[])
        } else {
          router.push("/login") // Redirect if not a student or not logged in
        }
      } catch (err: any) {
        setError(err.message || "Failed to fetch student data.")
        toast({
          title: "Error",
          description: err.message || "Failed to fetch student data.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }
    fetchUserAndData()
  }, [router, toast])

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

  const getCourseName = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId)
    return course ? course.name : "Unknown Course"
  }

  const getAttendanceSummary = () => {
    const summary: { [courseId: string]: { present: number; total: number } } = {}

    attendanceRecords.forEach((record) => {
      if (!summary[record.courseId]) {
        summary[record.courseId] = { present: 0, total: 0 }
      }
      summary[record.courseId].total++
      if (record.status === "present") {
        summary[record.courseId].present++
      }
    })

    return Object.entries(summary).map(([courseId, data]) => ({
      courseId,
      courseName: getCourseName(courseId),
      present: data.present,
      total: data.total,
      percentage: data.total > 0 ? Math.round((data.present / data.total) * 100) : 0,
    }))
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Loading dashboard...</p>
      </div>
    )
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>
  }

  const attendanceSummary = getAttendanceSummary()

  // Chart configurations
  const attendanceChartConfig: ChartConfig = {
    percentage: {
      label: "Attendance %",
      color: "hsl(var(--chart-1))",
    },
  }

  const statusChartConfig: ChartConfig = {
    present: { label: "Present", color: "hsl(var(--chart-1))" },
    absent: { label: "Absent", color: "hsl(var(--chart-2))" },
    late: { label: "Late", color: "hsl(var(--chart-3))" },
    excused: { label: "Excused", color: "hsl(var(--chart-4))" },
  }

  const attendanceRateData = attendanceSummary.map(summary => ({
    course: summary.courseName.length > 15 ? summary.courseName.substring(0, 15) + '...' : summary.courseName,
    percentage: summary.percentage,
  }))

  const statusData = [
    { name: "Present", value: attendanceRecords.filter(r => r.status === "present").length, fill: "hsl(var(--chart-1))" },
    { name: "Absent", value: attendanceRecords.filter(r => r.status === "absent").length, fill: "hsl(var(--chart-2))" },
    { name: "Late", value: attendanceRecords.filter(r => r.status === "late").length, fill: "hsl(var(--chart-3))" },
    { name: "Excused", value: attendanceRecords.filter(r => r.status === "excused").length, fill: "hsl(var(--chart-4))" },
  ]

  const overallAttendanceRate = attendanceSummary.length > 0
    ? attendanceSummary.reduce((sum, s) => sum + s.percentage, 0) / attendanceSummary.length
    : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Modern Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-white/20 shadow-lg">
        <div className="flex h-16 items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg">
              <User className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Student Dashboard
              </h1>
              <p className="text-xs text-muted-foreground">
                {currentTime.toLocaleDateString()} • {currentTime.toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Avatar className="h-8 w-8 ring-2 ring-blue-100">
              <AvatarImage src={currentUser?.photoURL || ""} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs">
                {currentUser?.displayName?.charAt(0)?.toUpperCase() || "S"}
              </AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm font-medium">{currentUser?.displayName}</p>
              <p className="text-xs text-muted-foreground">{currentUser?.email}</p>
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
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-bold mb-2">
                    Welcome back, {currentUser?.displayName?.split(' ')[0] || 'Student'}! 👋
                  </h2>
                  <p className="text-blue-100 text-lg mb-4">
                    Here's your attendance overview and progress.
                  </p>
                  <div className="flex items-center gap-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">{overallAttendanceRate.toFixed(1)}%</div>
                      <div className="text-sm text-blue-100">Overall Attendance</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">{attendanceSummary.length}</div>
                      <div className="text-sm text-blue-100">Courses Enrolled</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="text-2xl font-bold">{attendanceRecords.length}</div>
                      <div className="text-sm text-blue-100">Total Records</div>
                    </div>
                  </div>
                </div>
                <div className="hidden md:flex items-center gap-4">
                  <div className="text-center">
                    <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold ${
                      overallAttendanceRate >= 85 ? 'bg-green-500' :
                      overallAttendanceRate >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                    } text-white shadow-lg`}>
                      {overallAttendanceRate >= 85 ? '🎉' :
                       overallAttendanceRate >= 75 ? '👍' : '📚'}
                    </div>
                    <p className="text-sm text-blue-100 mt-2">
                      {overallAttendanceRate >= 85 ? 'Excellent!' :
                       overallAttendanceRate >= 75 ? 'Good job!' : 'Keep improving!'}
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
                <CardTitle className="text-sm font-medium text-green-700">Present Days</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-800">
                  {attendanceRecords.filter(r => r.status === "present").length}
                </div>
                <p className="text-xs text-green-600">
                  Days attended this semester
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-red-700">Absent Days</CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-800">
                  {attendanceRecords.filter(r => r.status === "absent").length}
                </div>
                <p className="text-xs text-red-600">
                  Days missed
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-yellow-700">Late Arrivals</CardTitle>
                <Clock className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-800">
                  {attendanceRecords.filter(r => r.status === "late").length}
                </div>
                <p className="text-xs text-yellow-600">
                  Times arrived late
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-100">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-blue-700">Overall Rate</CardTitle>
                <Target className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-800">
                  {overallAttendanceRate.toFixed(1)}%
                </div>
                <p className="text-xs text-blue-600">
                  {overallAttendanceRate >= 85 ? 'Excellent' :
                   overallAttendanceRate >= 75 ? 'Good' : 'Needs improvement'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 bg-white/50 backdrop-blur-sm">
              <TabsTrigger value="overview" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="analytics" className="gap-2">
                <TrendingUp className="h-4 w-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="records" className="gap-2">
                <FileText className="h-4 w-4" />
                Records
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-blue-600" />
                      Course Performance
                    </CardTitle>
                    <CardDescription>Your attendance across all enrolled courses</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {attendanceSummary.length > 0 ? (
                      <div className="space-y-4">
                        {attendanceSummary.map((summary) => (
                          <div key={summary.courseId} className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold text-blue-900">{summary.courseName}</h4>
                              <Badge variant={
                                summary.percentage >= 85 ? "default" :
                                summary.percentage >= 75 ? "secondary" : "destructive"
                              }>
                                {summary.percentage.toFixed(1)}%
                              </Badge>
                            </div>
                            <p className="text-sm text-blue-700 mb-3">
                              {summary.present} / {summary.total} classes attended
                            </p>
                            <Progress value={summary.percentage} className="h-2" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-muted-foreground">No attendance data available yet.</p>
                        <p className="text-sm text-muted-foreground">Your records will appear here once classes begin.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-purple-600" />
                      Recent Activity
                    </CardTitle>
                    <CardDescription>Your latest attendance records</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {attendanceRecords.length > 0 ? (
                      <div className="space-y-3">
                        {attendanceRecords.slice(0, 5).map((record) => (
                          <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className={`w-3 h-3 rounded-full ${
                                record.status === "present" ? "bg-green-500" :
                                record.status === "absent" ? "bg-red-500" :
                                record.status === "late" ? "bg-yellow-500" : "bg-blue-500"
                              }`} />
                              <div>
                                <p className="font-medium text-sm">{getCourseName(record.courseId)}</p>
                                <p className="text-xs text-muted-foreground">{formatDateToYYYYMMDD(record.date)}</p>
                              </div>
                            </div>
                            <Badge variant={
                              record.status === "present" ? "default" :
                              record.status === "absent" ? "destructive" :
                              record.status === "late" ? "secondary" : "outline"
                            }>
                              {record.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-muted-foreground">No recent activity.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardHeader>
                    <CardTitle>Attendance by Course</CardTitle>
                    <CardDescription>Performance comparison across your courses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={attendanceChartConfig} className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={attendanceRateData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="course" angle={-45} textAnchor="end" height={80} />
                          <YAxis />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="percentage" fill="var(--color-percentage)" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </CardContent>
                </Card>

                <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                  <CardHeader>
                    <CardTitle>Attendance Distribution</CardTitle>
                    <CardDescription>Breakdown of your attendance status</CardDescription>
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
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
            </TabsContent>

            <TabsContent value="records" className="space-y-6">
              <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-white/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-indigo-600" />
                    Complete Attendance Records
                  </CardTitle>
                  <CardDescription>Detailed history of all your attendance records</CardDescription>
                </CardHeader>
                <CardContent>
                  {attendanceRecords.length > 0 ? (
                    <div className="rounded-lg border bg-white overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-gray-50">
                            <TableHead className="font-semibold">Course</TableHead>
                            <TableHead className="font-semibold">Date</TableHead>
                            <TableHead className="font-semibold">Status</TableHead>
                            <TableHead className="font-semibold">Recorded By</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {attendanceRecords.map((record) => (
                            <TableRow key={record.id} className="hover:bg-gray-50">
                              <TableCell className="font-medium">{getCourseName(record.courseId)}</TableCell>
                              <TableCell>{formatDateToYYYYMMDD(record.date)}</TableCell>
                              <TableCell>
                                <Badge variant={
                                  record.status === "present" ? "default" :
                                  record.status === "absent" ? "destructive" :
                                  record.status === "late" ? "secondary" : "outline"
                                }>
                                  {record.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-muted-foreground">
                                Teacher/Delegate
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Records Yet</h3>
                      <p className="text-muted-foreground">
                        Your attendance records will appear here once classes begin and attendance is recorded.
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
