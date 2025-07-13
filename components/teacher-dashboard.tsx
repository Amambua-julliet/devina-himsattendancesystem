"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Clock, Users, BookOpen, CheckCircle, XCircle, AlertCircle, Calendar, Play } from "lucide-react"
// Add import for charts at the top
import AttendanceCharts from "@/components/attendance-charts"

interface TeacherDashboardProps {
  user: any
}

export default function TeacherDashboard({ user }: TeacherDashboardProps) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [attendanceSession, setAttendanceSession] = useState(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const courses = [
    {
      id: 1,
      name: "Data Structures & Algorithms",
      code: "CS301",
      schedule: "Mon, Wed, Fri 10:00-11:30",
      students: 45,
      nextClass: "2024-01-15 10:00",
    },
    {
      id: 2,
      name: "Database Systems",
      code: "CS401",
      schedule: "Tue, Thu 14:00-15:30",
      students: 38,
      nextClass: "2024-01-16 14:00",
    },
    {
      id: 3,
      name: "Software Engineering",
      code: "CS501",
      schedule: "Wed, Fri 16:00-17:30",
      students: 42,
      nextClass: "2024-01-17 16:00",
    },
  ]

  const students = [
    { id: 1, name: "John Smith", matricule: "ENG2024001", status: null },
    { id: 2, name: "Alice Johnson", matricule: "ENG2024002", status: null },
    { id: 3, name: "Bob Wilson", matricule: "ENG2024003", status: null },
    { id: 4, name: "Carol Davis", matricule: "ENG2024004", status: null },
    { id: 5, name: "David Brown", matricule: "ENG2024005", status: null },
  ]

  const [studentAttendance, setStudentAttendance] = useState(students)

  const isWithinClassTime = (schedule: string) => {
    // Mock logic - in real app, this would check actual schedule
    const now = currentTime.getHours()
    return now >= 10 && now <= 11 // Example: class is from 10-11 AM
  }

  const startAttendanceSession = (course: any) => {
    if (!isWithinClassTime(course.schedule)) {
      alert("Attendance can only be taken during scheduled class time!")
      return
    }
    setAttendanceSession(course)
  }

  const markAttendance = (studentId: number, status: "present" | "absent") => {
    setStudentAttendance((prev) => prev.map((student) => (student.id === studentId ? { ...student, status } : student)))
  }

  const submitAttendance = () => {
    // In real app, this would save to Firebase
    console.log("Submitting attendance:", studentAttendance)
    alert("Attendance submitted successfully!")
    setAttendanceSession(null)
    setStudentAttendance(students.map((s) => ({ ...s, status: null })))
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">My Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{courses.length}</div>
            <p className="text-xs text-blue-600">Active courses</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Total Students</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">
              {courses.reduce((sum, course) => sum + course.students, 0)}
            </div>
            <p className="text-xs text-blue-600">Across all courses</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Today's Classes</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">2</div>
            <p className="text-xs text-blue-600">Scheduled for today</p>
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

      {/* Add Analytics Section before Tabs */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">My Course Analytics</CardTitle>
          <CardDescription className="text-blue-700">Attendance insights for your courses</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <AttendanceCharts userRole="teacher" />
        </CardContent>
      </Card>

      <Tabs defaultValue="courses" className="space-y-4">
        <TabsList className="bg-blue-50 border border-blue-200">
          <TabsTrigger value="courses" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            My Courses
          </TabsTrigger>
          <TabsTrigger value="attendance" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Take Attendance
          </TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Attendance History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="courses" className="space-y-4">
          <Card className="shadow-lg border-blue-100">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
              <CardTitle className="text-blue-900">Course Schedule</CardTitle>
              <CardDescription className="text-blue-700">Your assigned courses and schedules</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Schedule</TableHead>
                    <TableHead>Students</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.map((course) => (
                    <TableRow key={course.id}>
                      <TableCell className="font-medium">{course.name}</TableCell>
                      <TableCell>{course.code}</TableCell>
                      <TableCell>{course.schedule}</TableCell>
                      <TableCell>{course.students}</TableCell>
                      <TableCell>
                        <Badge
                          variant={isWithinClassTime(course.schedule) ? "default" : "secondary"}
                          className={
                            isWithinClassTime(course.schedule) ? "bg-green-600 text-white" : "bg-gray-200 text-gray-700"
                          }
                        >
                          {isWithinClassTime(course.schedule) ? "Active" : "Scheduled"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          onClick={() => startAttendanceSession(course)}
                          disabled={!isWithinClassTime(course.schedule)}
                          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300"
                        >
                          Take Attendance
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-4">
          {!attendanceSession ? (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Select a course from the "My Courses" tab to start taking attendance. Note: Attendance can only be taken
                during scheduled class time.
              </AlertDescription>
            </Alert>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Taking Attendance - {attendanceSession.name}</span>
                  <Badge variant="default">
                    <Play className="h-3 w-3 mr-1" />
                    Active Session
                  </Badge>
                </CardTitle>
                <CardDescription>
                  Mark student attendance for {attendanceSession.code} - {currentTime.toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Matricule</TableHead>
                      <TableHead>Present</TableHead>
                      <TableHead>Absent</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentAttendance.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.matricule}</TableCell>
                        <TableCell>
                          <Checkbox
                            checked={student.status === "present"}
                            onCheckedChange={() => markAttendance(student.id, "present")}
                          />
                        </TableCell>
                        <TableCell>
                          <Checkbox
                            checked={student.status === "absent"}
                            onCheckedChange={() => markAttendance(student.id, "absent")}
                          />
                        </TableCell>
                        <TableCell>
                          {student.status === "present" && (
                            <Badge variant="default">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Present
                            </Badge>
                          )}
                          {student.status === "absent" && (
                            <Badge variant="destructive">
                              <XCircle className="h-3 w-3 mr-1" />
                              Absent
                            </Badge>
                          )}
                          {!student.status && <Badge variant="outline">Pending</Badge>}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setAttendanceSession(null)}>
                    Cancel
                  </Button>
                  <Button onClick={submitAttendance} disabled={studentAttendance.some((s) => !s.status)}>
                    Submit Attendance
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Attendance History</CardTitle>
              <CardDescription>Previous attendance records</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Present</TableHead>
                    <TableHead>Absent</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Attendance Rate</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>2024-01-12</TableCell>
                    <TableCell>Data Structures & Algorithms</TableCell>
                    <TableCell>42</TableCell>
                    <TableCell>3</TableCell>
                    <TableCell>45</TableCell>
                    <TableCell>
                      <Badge variant="default">93.3%</Badge>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>2024-01-11</TableCell>
                    <TableCell>Database Systems</TableCell>
                    <TableCell>35</TableCell>
                    <TableCell>3</TableCell>
                    <TableCell>38</TableCell>
                    <TableCell>
                      <Badge variant="default">92.1%</Badge>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
