"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { logoutUser, getCurrentUserProfile } from "@/lib/firebase-auth"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { getAttendanceRecordsByStudent, getCourseById } from "@/lib/firebase-firestore"
import type { AttendanceRecord, Course, UserProfile } from "@/types/user"
import { formatDateToYYYYMMDD, calculateAttendancePercentage } from "@/lib/attendance-utils"
import { Progress } from "@/components/ui/progress"
import { Loader2 } from "lucide-react" // Import Loader2 from lucide-react

export default function StudentDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("overview")
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
      percentage: calculateAttendancePercentage(data.present, data.total),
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

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 justify-between">
        <h1 className="text-xl font-semibold">Student Dashboard</h1>
        <Button onClick={handleLogout} variant="outline">
          Logout
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="records">My Records</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>My Attendance Summary</CardTitle>
                <CardDescription>Overview of your attendance across all enrolled courses.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {attendanceSummary.length > 0 ? (
                  <div className="grid gap-4">
                    {attendanceSummary.map((summary) => (
                      <Card key={summary.courseId} className="p-4">
                        <CardTitle className="text-lg">{summary.courseName}</CardTitle>
                        <CardDescription className="mt-1">
                          {summary.present} / {summary.total} classes attended
                        </CardDescription>
                        <div className="flex items-center gap-2 mt-2">
                          <Progress value={summary.percentage} className="w-full" />
                          <span className="text-sm font-medium">{summary.percentage.toFixed(1)}%</span>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground">No attendance data available yet.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="records" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>My Attendance Records</CardTitle>
                <CardDescription>Detailed list of your attendance records.</CardDescription>
              </CardHeader>
              <CardContent>
                {attendanceRecords.length > 0 ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Course</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Recorded By</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {attendanceRecords.map((record) => (
                          <TableRow key={record.id}>
                            <TableCell>{getCourseName(record.courseId)}</TableCell>
                            <TableCell>{formatDateToYYYYMMDD(record.date)}</TableCell>
                            <TableCell>{record.status}</TableCell>
                            <TableCell>N/A (Recorded by Teacher/Delegate)</TableCell>{" "}
                            {/* You might want to fetch recorder's name */}
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground">No individual attendance records found.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
