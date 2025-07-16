"use client"

import { Separator } from "@/components/ui/separator"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, School, Building2, BookOpen, GraduationCap, UserCheck, Loader2 } from "lucide-react"
import UserManagement from "@/components/admin/user-management"
import SchoolManagement from "@/components/admin/school-management"
import DepartmentManagement from "@/components/admin/department-management"
import CourseManagement from "@/components/admin/course-management"
import { getDashboardStats } from "@/lib/firebase-admin"
import { toast } from "@/components/ui/use-toast"
import type { UserProfile } from "@/types/user"

interface AdminDashboardProps {
  user: UserProfile
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingApprovals: 0,
    totalSchools: 0,
    totalDepartments: 0,
    totalCourses: 0,
    totalTeachers: 0,
    totalStudents: 0,
    todayAttendance: { present: 0, absent: 0, total: 0, rate: "0.00" },
  })
  const [loadingStats, setLoadingStats] = useState(true)
  const [errorStats, setErrorStats] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("users")

  useEffect(() => {
    const fetchStats = async () => {
      setLoadingStats(true)
      setErrorStats(null)
      const result = await getDashboardStats()
      if (result.success && result.data) {
        setStats(result.data)
      } else {
        setErrorStats(result.error || "Failed to fetch dashboard statistics.")
        toast({
          title: "Error",
          description: result.error || "Failed to fetch dashboard statistics.",
          variant: "destructive",
        })
      }
      setLoadingStats(false)
    }
    fetchStats()
  }, [])

  const StatCard = ({ title, value, icon: Icon, description, color = "blue" }) => (
    <Card className={`shadow-lg border-${color}-100 hover:shadow-xl transition-shadow`}>
      <CardHeader className={`bg-gradient-to-r from-${color}-50 to-${color}-100 border-b border-${color}-200`}>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className={`text-${color}-900 text-lg`}>{title}</CardTitle>
            <CardDescription className={`text-${color}-700`}>{description}</CardDescription>
          </div>
          <Icon className={`h-8 w-8 text-${color}-600`} />
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className={`text-3xl font-bold text-${color}-900`}>
          {loadingStats ? <Loader2 className="h-8 w-8 animate-spin" /> : value}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Users"
              value={stats?.totalUsers || 0}
              icon={Users}
              description={`${stats?.pendingApprovals || 0} pending approvals`}
              color="blue"
            />
            <StatCard
              title="Total Schools"
              value={stats?.totalSchools || 0}
              icon={School}
              description="Active institutions"
              color="green"
            />
            <StatCard
              title="Total Departments"
              value={stats?.totalDepartments || 0}
              icon={Building2}
              description="All academic departments"
              color="purple"
            />
            <StatCard
              title="Total Courses"
              value={stats?.totalCourses || 0}
              icon={BookOpen}
              description="Courses offered"
              color="orange"
            />
            <StatCard
              title="Total Teachers"
              value={stats?.totalTeachers || 0}
              icon={UserCheck}
              description="Registered faculty"
              color="red"
            />
            <StatCard
              title="Total Students"
              value={stats?.totalStudents || 0}
              icon={GraduationCap}
              description="Enrolled students"
              color="teal"
            />
          </div>
          <Separator className="my-6" />
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 w-full">
            <TabsList className="grid w-full grid-cols-4 bg-white border border-gray-200 shadow-sm">
              <TabsTrigger value="users" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <Users className="h-4 w-4 mr-2" />
                Users
              </TabsTrigger>
              <TabsTrigger value="schools" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <School className="h-4 w-4 mr-2" />
                Schools
              </TabsTrigger>
              <TabsTrigger
                value="departments"
                className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                <Building2 className="h-4 w-4 mr-2" />
                Departments
              </TabsTrigger>
              <TabsTrigger value="courses" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <BookOpen className="h-4 w-4 mr-2" />
                Courses
              </TabsTrigger>
            </TabsList>

            <TabsContent value="users">
              <UserManagement />
            </TabsContent>

            <TabsContent value="schools">
              <SchoolManagement />
            </TabsContent>

            <TabsContent value="departments">
              <DepartmentManagement />
            </TabsContent>

            <TabsContent value="courses">
              <CourseManagement />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
