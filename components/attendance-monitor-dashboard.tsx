"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Monitor, Users, Pause, Play, Eye, AlertTriangle, BookOpen } from "lucide-react"
// Add import for charts at the top
import AttendanceCharts from "@/components/attendance-charts"

interface AttendanceMonitorDashboardProps {
  user: any
}

export default function AttendanceMonitorDashboard({ user }: AttendanceMonitorDashboardProps) {
  const [selectedDepartment, setSelectedDepartment] = useState("")
  const [selectedCourse, setSelectedCourse] = useState("")
  const [monitoringSession, setMonitoringSession] = useState(null)
  const [pausedSessions, setPausedSessions] = useState(new Set())

  const departments = [
    { id: 1, name: "Computer Science" },
    { id: 2, name: "Electrical Engineering" },
    { id: 3, name: "Mechanical Engineering" },
  ]

  const courses = [
    {
      id: 1,
      name: "Data Structures & Algorithms",
      code: "CS301",
      department: "Computer Science",
      teacher: "Prof. Michael Chen",
      schedule: "Mon, Wed, Fri 10:00-11:30",
      students: 45,
      isActive: true,
      attendanceInProgress: true,
    },
    {
      id: 2,
      name: "Database Systems",
      code: "CS401",
      department: "Computer Science",
      teacher: "Dr. Sarah Wilson",
      schedule: "Tue, Thu 14:00-15:30",
      students: 38,
      isActive: false,
      attendanceInProgress: false,
    },
  ]

  const liveAttendance = [
    { id: 1, name: "John Smith", matricule: "ENG2024001", status: "present", timestamp: "10:05 AM" },
    { id: 2, name: "Alice Johnson", matricule: "ENG2024002", status: "present", timestamp: "10:03 AM" },
    { id: 3, name: "Bob Wilson", matricule: "ENG2024003", status: "absent", timestamp: "-" },
    { id: 4, name: "Carol Davis", matricule: "ENG2024004", status: "present", timestamp: "10:07 AM" },
  ]

  const teacherAttendance = [
    { id: 1, name: "Prof. Michael Chen", course: "CS301", status: "present", timestamp: "09:58 AM" },
    { id: 2, name: "Dr. Sarah Wilson", course: "CS401", status: "present", timestamp: "13:55 PM" },
  ]

  const pauseAttendanceSession = (courseId: number) => {
    setPausedSessions((prev) => new Set([...prev, courseId]))
    alert("Attendance session paused. Teachers and delegates cannot take attendance for this course.")
  }

  const resumeAttendanceSession = (courseId: number) => {
    setPausedSessions((prev) => {
      const newSet = new Set(prev)
      newSet.delete(courseId)
      return newSet
    })
    alert("Attendance session resumed.")
  }

  const startMonitoring = (course: any) => {
    setMonitoringSession(course)
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Active Sessions</CardTitle>
            <Monitor className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">
              {courses.filter((c) => c.attendanceInProgress).length}
            </div>
            <p className="text-xs text-blue-600">Ongoing attendance</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Paused Sessions</CardTitle>
            <Pause className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{pausedSessions.size}</div>
            <p className="text-xs text-blue-600">Manually paused</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{courses.length}</div>
            <p className="text-xs text-blue-600">Under monitoring</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Departments</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{departments.length}</div>
            <p className="text-xs text-blue-600">Monitored departments</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Real-time Analytics Section before Tabs */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Real-time Monitoring Analytics</CardTitle>
          <CardDescription className="text-blue-700">Live attendance monitoring and system insights</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <AttendanceCharts userRole="monitor" />
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="bg-blue-50 border border-blue-200">
          <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Live Overview
          </TabsTrigger>
          <TabsTrigger value="monitor" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Take Attendance
          </TabsTrigger>
          <TabsTrigger value="control" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Session Control
          </TabsTrigger>
          <TabsTrigger value="reports" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Reports
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="shadow-lg border-blue-100">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
                <CardTitle className="text-blue-900">Active Attendance Sessions</CardTitle>
                <CardDescription className="text-blue-700">Real-time monitoring of ongoing sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Course</TableHead>
                      <TableHead>Teacher</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {courses
                      .filter((c) => c.attendanceInProgress)
                      .map((course) => (
                        <TableRow key={course.id}>
                          <TableCell className="font-medium">{course.code}</TableCell>
                          <TableCell>{course.teacher}</TableCell>
                          <TableCell>
                            <Badge
                              variant={pausedSessions.has(course.id) ? "destructive" : "default"}
                              className={
                                pausedSessions.has(course.id) ? "bg-red-600 text-white" : "bg-green-600 text-white"
                              }
                            >
                              {pausedSessions.has(course.id) ? "Paused" : "Active"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => startMonitoring(course)}
                              className="border-blue-300 text-blue-700 hover:bg-blue-50"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-blue-100">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
                <CardTitle className="text-blue-900">Teacher Attendance Status</CardTitle>
                <CardDescription className="text-blue-700">
                  Current teacher attendance for active periods
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Teacher</TableHead>
                      <TableHead>Course</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teacherAttendance.map((teacher) => (
                      <TableRow key={teacher.id}>
                        <TableCell className="font-medium">{teacher.name}</TableCell>
                        <TableCell>{teacher.course}</TableCell>
                        <TableCell>
                          <Badge variant="default">Present</Badge>
                        </TableCell>
                        <TableCell>{teacher.timestamp}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {monitoringSession && (
            <Card className="shadow-lg border-blue-100">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
                <CardTitle className="text-blue-900">Live Monitoring - {monitoringSession.name}</CardTitle>
                <CardDescription className="text-blue-700">Real-time student attendance tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Matricule</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {liveAttendance.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.matricule}</TableCell>
                        <TableCell>
                          <Badge variant={student.status === "present" ? "default" : "destructive"}>
                            {student.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{student.timestamp}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="monitor" className="space-y-4">
          <Card className="shadow-lg border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
              <CardTitle className="text-blue-900">Take Attendance as Monitor</CardTitle>
              <CardDescription className="text-blue-700">
                Override and take attendance for any course during its period
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Department</label>
                  <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.name}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Course</label>
                  <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select course" />
                    </SelectTrigger>
                    <SelectContent>
                      {courses
                        .filter((c) => !selectedDepartment || c.department === selectedDepartment)
                        .map((course) => (
                          <SelectItem key={course.id} value={course.code}>
                            {course.code} - {course.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {selectedCourse && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    Taking attendance as a monitor will pause the current session and prevent teachers/delegates from
                    marking attendance for this course.
                  </AlertDescription>
                </Alert>
              )}

              <Button disabled={!selectedCourse} onClick={() => alert("Monitor attendance session started!")}>
                Start Monitor Session
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="control" className="space-y-4">
          <Card className="shadow-lg border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
              <CardTitle className="text-blue-900">Session Control Panel</CardTitle>
              <CardDescription className="text-blue-700">Pause or resume attendance sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell className="font-medium">
                        {course.code} - {course.name}
                      </TableCell>
                      <TableCell>{course.teacher}</TableCell>
                      <TableCell>{course.department}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            !course.attendanceInProgress
                              ? "secondary"
                              : pausedSessions.has(course.id)
                                ? "destructive"
                                : "default"
                          }
                        >
                          {!course.attendanceInProgress
                            ? "Inactive"
                            : pausedSessions.has(course.id)
                              ? "Paused"
                              : "Active"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {course.attendanceInProgress && (
                          <div className="flex space-x-2">
                            {pausedSessions.has(course.id) ? (
                              <Button size="sm" variant="outline" onClick={() => resumeAttendanceSession(course.id)}>
                                <Play className="h-4 w-4 mr-1" />
                                Resume
                              </Button>
                            ) : (
                              <Button size="sm" variant="outline" onClick={() => pauseAttendanceSession(course.id)}>
                                <Pause className="h-4 w-4 mr-1" />
                                Pause
                              </Button>
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card className="shadow-lg border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
              <CardTitle className="text-blue-900">Attendance Reports</CardTitle>
              <CardDescription className="text-blue-700">Comprehensive attendance analytics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Daily Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Sessions:</span>
                        <span className="font-semibold">8</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completed:</span>
                        <span className="font-semibold">6</span>
                      </div>
                      <div className="flex justify-between">
                        <span>In Progress:</span>
                        <span className="font-semibold">2</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Student Attendance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Average Rate:</span>
                        <span className="font-semibold">92.5%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Present Today:</span>
                        <span className="font-semibold">234</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Absent Today:</span>
                        <span className="font-semibold">19</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Teacher Attendance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Present:</span>
                        <span className="font-semibold">15/16</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rate:</span>
                        <span className="font-semibold">93.8%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>On Time:</span>
                        <span className="font-semibold">14/15</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
