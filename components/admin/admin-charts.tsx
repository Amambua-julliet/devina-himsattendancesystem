"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"
import { getAllUsers, getAllSchools, getAllDepartments, getAllCourses, getAllAttendanceRecords } from "@/lib/firebase-firestore"
import type { UserProfile, School, Department, Course, AttendanceRecord } from "@/types/user"
import { Loader2, Users, Building, BookOpen, GraduationCap, Calendar } from "lucide-react"

interface DashboardStats {
  totalUsers: number
  totalSchools: number
  totalDepartments: number
  totalCourses: number
  totalAttendanceRecords: number
  usersByRole: Record<string, number>
  attendanceByStatus: Record<string, number>
  departmentsBySchool: Record<string, number>
}

export default function AdminCharts() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const [users, schools, departments, courses, attendanceRecords] = await Promise.all([
        getAllUsers(),
        getAllSchools(),
        getAllDepartments(),
        getAllCourses(),
        getAllAttendanceRecords(),
      ])

      // Calculate stats
      const usersByRole: Record<string, number> = {}
      users.forEach(user => {
        usersByRole[user.role] = (usersByRole[user.role] || 0) + 1
      })

      const attendanceByStatus: Record<string, number> = {}
      attendanceRecords.forEach(record => {
        attendanceByStatus[record.status] = (attendanceByStatus[record.status] || 0) + 1
      })

      const departmentsBySchool: Record<string, number> = {}
      departments.forEach(dept => {
        const schoolName = schools.find(s => s.id === dept.schoolId)?.name || 'Unknown'
        departmentsBySchool[schoolName] = (departmentsBySchool[schoolName] || 0) + 1
      })

      setStats({
        totalUsers: users.length,
        totalSchools: schools.length,
        totalDepartments: departments.length,
        totalCourses: courses.length,
        totalAttendanceRecords: attendanceRecords.length,
        usersByRole,
        attendanceByStatus,
        departmentsBySchool,
      })
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading dashboard data...</span>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="p-8">
        <p>Failed to load dashboard data. Please try again.</p>
      </div>
    )
  }

  // Chart configurations
  const userRoleChartData = Object.entries(stats.usersByRole).map(([role, count], index) => ({
    role: role.replace('_', ' ').toUpperCase(),
    count,
    fill: `hsl(var(--chart-${(index % 5) + 1}))`,
  }))

  const userRoleChartConfig: ChartConfig = {
    count: { label: "Count" },
    ...Object.fromEntries(
      Object.keys(stats.usersByRole).map((role, index) => [
        role.replace('_', ' ').toUpperCase(),
        {
          label: role.replace('_', ' ').toUpperCase(),
          color: `hsl(var(--chart-${(index % 5) + 1}))`,
        },
      ])
    ),
  }

  const attendanceChartData = Object.entries(stats.attendanceByStatus).map(([status, count], index) => ({
    status: status.charAt(0).toUpperCase() + status.slice(1),
    count,
    fill: `hsl(var(--chart-${(index % 5) + 1}))`,
  }))

  const attendanceChartConfig: ChartConfig = {
    count: { label: "Count" },
    ...Object.fromEntries(
      Object.keys(stats.attendanceByStatus).map((status, index) => [
        status.charAt(0).toUpperCase() + status.slice(1),
        {
          label: status.charAt(0).toUpperCase() + status.slice(1),
          color: `hsl(var(--chart-${(index % 5) + 1}))`,
        },
      ])
    ),
  }

  const departmentSchoolChartData = Object.entries(stats.departmentsBySchool).map(([school, count]) => ({
    school: school.length > 15 ? school.substring(0, 15) + '...' : school,
    count,
  }))

  const departmentSchoolChartConfig: ChartConfig = {
    count: { label: "Departments" },
    school: { label: "School" },
  }

  return (
    <div className="space-y-6 p-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Schools</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSchools}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Departments</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDepartments}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCourses}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Records</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAttendanceRecords}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Users by Role Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Users by Role</CardTitle>
          </CardHeader>
          <CardContent>
            {userRoleChartData.length > 0 ? (
              <ChartContainer config={userRoleChartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={userRoleChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {userRoleChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <p className="text-center text-muted-foreground">No user data available</p>
            )}
          </CardContent>
        </Card>

        {/* Attendance Status Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance by Status</CardTitle>
          </CardHeader>
          <CardContent>
            {attendanceChartData.length > 0 ? (
              <ChartContainer config={attendanceChartConfig} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="status" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <p className="text-center text-muted-foreground">No attendance data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Departments by School Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Departments by School</CardTitle>
        </CardHeader>
        <CardContent>
          {departmentSchoolChartData.length > 0 ? (
            <ChartContainer config={departmentSchoolChartConfig} className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentSchoolChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="school" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          ) : (
            <p className="text-center text-muted-foreground">No department data available</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}