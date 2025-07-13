"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Clock, Users, CheckCircle, XCircle, AlertCircle, BookOpen } from "lucide-react"
// Add import for charts at the top
import AttendanceCharts from "@/components/attendance-charts"

interface ClassDelegateDashboardProps {
  user: any
}

export default function ClassDelegateDashboard({ user }: ClassDelegateDashboardProps) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [attendanceSession, setAttendanceSession] = useState(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const todaySchedule = [
    {
      id: 1,
      course: "Data Structures & Algorithms",
      code: "CS301",
      teacher: "Prof. Michael Chen",
      time: "10:00-11:30",
      status: "completed",
      teacherPresent: true,
    },
    {
      id: 2,
      course: "Database Systems",
      code: "CS401",
      teacher: "Dr. Sarah Wilson",
      time: "14:00-15:30",
      status: "active",
      teacherPresent: null,
    },
    {
      id: 3,
      course: "Software Engineering",
      code: "CS501",
      teacher: "Prof. David Brown",
      time: "16:00-17:30",
      status: "upcoming",
      teacherPresent: null,
    },
  ]

  const [teacherAttendance, setTeacherAttendance] = useState(todaySchedule)

  const isWithinClassTime = (timeSlot: string) => {
    // Mock logic - in real app, this would check actual schedule
    const now = currentTime.getHours()
    const [startTime] = timeSlot.split("-")[0].split(":")
    const classHour = Number.parseInt(startTime)
    return now >= classHour && now < classHour + 2
  }

  const markTeacherAttendance = (scheduleId: number, present: boolean) => {
    const schedule = teacherAttendance.find((s) => s.id === scheduleId)
    if (!schedule) return

    if (!isWithinClassTime(schedule.time)) {
      alert("Teacher attendance can only be marked during the scheduled class period!")
      return
    }

    setTeacherAttendance((prev) =>
      prev.map((item) => (item.id === scheduleId ? { ...item, teacherPresent: present, status: "completed" } : item)),
    )

    alert(`Teacher marked as ${present ? "present" : "absent"} for ${schedule.course}`)
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">My Class</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{user.class}</div>
            <p className="text-xs text-blue-600">Class delegate for</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Today's Classes</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{todaySchedule.length}</div>
            <p className="text-xs text-blue-600">Scheduled periods</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">
              {teacherAttendance.filter((s) => s.status === "completed").length}
            </div>
            <p className="text-xs text-blue-600">Attendance marked</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Current Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-blue-900">{currentTime.toLocaleTimeString()}</div>
            <p className="text-xs text-blue-600">{currentTime.toLocaleDateString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Class Performance Analytics Section before Tabs */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Class Performance Analytics</CardTitle>
          <CardDescription className="text-blue-700">Teacher attendance insights for your class</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <AttendanceCharts userRole="delegate" />
        </CardContent>
      </Card>

      <Tabs defaultValue="schedule" className="space-y-4">
        <TabsList className="bg-blue-50 border border-blue-200">
          <TabsTrigger value="schedule" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Today's Schedule
          </TabsTrigger>
          <TabsTrigger value="attendance" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Mark Attendance
          </TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Attendance History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="space-y-4">
          <Card className="shadow-lg border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
              <CardTitle className="text-blue-900">Class Schedule - {currentTime.toLocaleDateString()}</CardTitle>
              <CardDescription className="text-blue-700">Today's classes and teacher attendance status</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Teacher Present</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teacherAttendance.map((schedule) => (
                    <TableRow key={schedule.id}>
                      <TableCell className="font-medium">{schedule.time}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{schedule.course}</div>
                          <div className="text-sm text-muted-foreground">{schedule.code}</div>
                        </div>
                      </TableCell>
                      <TableCell>{schedule.teacher}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            schedule.status === "completed"
                              ? "default"
                              : schedule.status === "active"
                                ? "destructive"
                                : "secondary"
                          }
                          className={
                            schedule.status === "active" && isWithinClassTime(schedule.time)
                              ? "bg-blue-600 text-white"
                              : schedule.status === "completed"
                                ? "bg-green-600 text-white"
                                : "bg-gray-200 text-gray-700"
                          }
                        >
                          {schedule.status === "active" && isWithinClassTime(schedule.time)
                            ? "Active"
                            : schedule.status === "completed"
                              ? "Completed"
                              : "Upcoming"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {schedule.teacherPresent === true && (
                          <Badge variant="default">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Present
                          </Badge>
                        )}
                        {schedule.teacherPresent === false && (
                          <Badge variant="destructive">
                            <XCircle className="h-3 w-3 mr-1" />
                            Absent
                          </Badge>
                        )}
                        {schedule.teacherPresent === null && <Badge variant="outline">Pending</Badge>}
                      </TableCell>
                      <TableCell>
                        {schedule.status !== "completed" && isWithinClassTime(schedule.time) && (
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markTeacherAttendance(schedule.id, true)}
                              className="border-green-300 text-green-700 hover:bg-green-50"
                            >
                              Present
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => markTeacherAttendance(schedule.id, false)}
                              className="border-red-300 text-red-700 hover:bg-red-50"
                            >
                              Absent
                            </Button>
                          </div>
                        )}
                        {!isWithinClassTime(schedule.time) && schedule.status !== "completed" && (
                          <span className="text-sm text-muted-foreground">
                            {schedule.status === "upcoming" ? "Not yet time" : "Period ended"}
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              As a class delegate, you can only mark teacher attendance during the scheduled class periods. The system
              will prevent marking attendance outside of these time windows.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4">
            {teacherAttendance
              .filter((schedule) => isWithinClassTime(schedule.time) && schedule.teacherPresent === null)
              .map((schedule) => (
                <Card key={schedule.id}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>
                        {schedule.course} - {schedule.code}
                      </span>
                      <Badge variant="destructive">Active Period</Badge>
                    </CardTitle>
                    <CardDescription>
                      Teacher: {schedule.teacher} | Time: {schedule.time}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-4">
                      <span className="font-medium">Mark teacher attendance:</span>
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => markTeacherAttendance(schedule.id, true)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Present
                        </Button>
                        <Button onClick={() => markTeacherAttendance(schedule.id, false)} variant="destructive">
                          <XCircle className="h-4 w-4 mr-2" />
                          Absent
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

            {teacherAttendance.filter(
              (schedule) => isWithinClassTime(schedule.time) && schedule.teacherPresent === null,
            ).length === 0 && (
              <Card>
                <CardContent className="text-center py-8">
                  <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Periods</h3>
                  <p className="text-muted-foreground">
                    There are no classes currently in session that require teacher attendance marking.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Teacher Attendance History</CardTitle>
              <CardDescription>Previous teacher attendance records marked by you</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Marked At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>2024-01-12</TableCell>
                    <TableCell>Data Structures & Algorithms</TableCell>
                    <TableCell>Prof. Michael Chen</TableCell>
                    <TableCell>10:00-11:30</TableCell>
                    <TableCell>
                      <Badge variant="default">Present</Badge>
                    </TableCell>
                    <TableCell>10:02 AM</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>2024-01-11</TableCell>
                    <TableCell>Database Systems</TableCell>
                    <TableCell>Dr. Sarah Wilson</TableCell>
                    <TableCell>14:00-15:30</TableCell>
                    <TableCell>
                      <Badge variant="default">Present</Badge>
                    </TableCell>
                    <TableCell>14:01 PM</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>2024-01-10</TableCell>
                    <TableCell>Software Engineering</TableCell>
                    <TableCell>Prof. David Brown</TableCell>
                    <TableCell>16:00-17:30</TableCell>
                    <TableCell>
                      <Badge variant="destructive">Absent</Badge>
                    </TableCell>
                    <TableCell>16:05 PM</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Summary Statistics</CardTitle>
              <CardDescription>Your performance as class delegate</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">95%</div>
                  <div className="text-sm text-muted-foreground">Teacher Attendance Rate</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">47</div>
                  <div className="text-sm text-muted-foreground">Sessions Recorded</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">100%</div>
                  <div className="text-sm text-muted-foreground">On-Time Marking</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
