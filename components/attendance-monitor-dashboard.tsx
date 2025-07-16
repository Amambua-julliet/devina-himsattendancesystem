"use client"

import { useEffect } from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { logoutUser } from "@/lib/firebase-auth"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { getAllAttendanceRecords, getAllCoursesMonitor, getAllUsersMonitor } from "@/lib/firebase-monitor"
import type { AttendanceRecord, Course, UserProfile } from "@/types/user"
import AttendanceCharts from "./attendance-charts"
import { formatDateToYYYYMMDD } from "@/lib/attendance-utils"

export default function AttendanceMonitorDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("overview")
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [fetchedRecords, fetchedCourses, fetchedUsers] = await Promise.all([
        getAllAttendanceRecords(),
        getAllCoursesMonitor(),
        getAllUsersMonitor(),
      ])
      setAttendanceRecords(fetchedRecords)
      setCourses(fetchedCourses)
      setUsers(fetchedUsers)
    } catch (err: any) {
      setError(err.message || "Failed to fetch data.")
      toast({
        title: "Error",
        description: err.message || "Failed to fetch data.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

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

  const getUserDisplayName = (uid: string) => {
    const user = users.find((u) => u.uid === uid)
    return user ? user.displayName : "Unknown User"
  }

  const getCourseName = (courseId: string) => {
    const course = courses.find((c) => c.id === courseId)
    return course ? course.name : "Unknown Course"
  }

  if (loading) {
    return <div className="text-center py-8">Loading dashboard...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-red-500">Error: {error}</div>
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 justify-between">
        <h1 className="text-xl font-semibold">Attendance Monitor Dashboard</h1>
        <Button onClick={handleLogout} variant="outline">
          Logout
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="records">All Records</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Dashboard Overview</CardTitle>
                <CardDescription>Summary of overall attendance and key statistics.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <AttendanceCharts />
                {/* Add more monitor-specific overview components here */}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="records" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>All Attendance Records</CardTitle>
                <CardDescription>Detailed list of all attendance records across courses.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Course</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Recorded By</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {attendanceRecords.map((record) => (
                        <TableRow key={record.id}>
                          <TableCell>{getUserDisplayName(record.studentId)}</TableCell>
                          <TableCell>{getCourseName(record.courseId)}</TableCell>
                          <TableCell>{formatDateToYYYYMMDD(record.date)}</TableCell>
                          <TableCell>{record.status}</TableCell>
                          <TableCell>{getUserDisplayName(record.recordedBy)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
