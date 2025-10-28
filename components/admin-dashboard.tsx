"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import UserManagement from "./admin/user-management"
import SchoolManagement from "./admin/school-management"
import DepartmentManagement from "./admin/department-management"
import CourseManagement from "@/components/admin/course-management"
import LevelManagement from "@/components/admin/level-management"
import TimetableManagement from "@/components/admin/timetable-management"
import TeacherRecords from "@/components/admin/teacher-records"
import StudentAttendanceView from "@/components/admin/student-attendance-view"
import MonitorRecordsView from "@/components/admin/monitor-records-view"
import AdminCharts from "./admin/admin-charts"
import CDTeacherAttendance from "./admin/cd-teacher-attendance"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useIsMobile } from "@/hooks/use-mobile"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Menu,
  Settings,
  Bell,
  Search,
  Plus,
  Users,
  Building,
  BookOpen,
  GraduationCap,
  Calendar,
  BarChart3,
  Shield,
  Database,
  Activity,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  UserCheck,
  FileText,
  Zap,
  ClipboardList,
  Users2
} from "lucide-react"
import { seedDatabase } from "@/app/actions/seed-data"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const isMobile = useIsMobile()
  const { toast } = useToast()
  const { user } = useAuth()
  const [seeding, setSeeding] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())

  const handleSeedData = async () => {
    setSeeding(true)
    try {
      const result = await seedDatabase()
      if (result.success) {
        toast({
          title: "Seeding Successful",
          description: result.message,
        })
      } else {
        toast({
          title: "Seeding Failed",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error: any) {
      toast({
        title: "Seeding Error",
        description: error.message || "An unexpected error occurred during seeding.",
        variant: "destructive",
      })
    } finally {
      setSeeding(false)
      // Optionally refresh data in current tab after seeding
      // This would require passing a refresh function to renderContent or re-fetching data here
    }
  }

  const tabs = [
    {
      value: "overview",
      label: "Dashboard Overview",
      description: "Analytics & Insights",
      icon: BarChart3,
      color: "bg-gradient-to-br from-blue-500 to-purple-600"
    },
    {
      value: "users",
      label: "User Management",
      description: "Manage system users",
      icon: Users,
      color: "bg-gradient-to-br from-green-500 to-teal-600"
    },
    {
      value: "schools",
      label: "School Management",
      description: "Manage educational institutions",
      icon: Building,
      color: "bg-gradient-to-br from-orange-500 to-red-600"
    },
    {
      value: "departments",
      label: "Department Management",
      description: "Academic departments",
      icon: GraduationCap,
      color: "bg-gradient-to-br from-purple-500 to-pink-600"
    },
    {
      value: "levels",
      label: "Level Management",
      description: "Academic levels & grades",
      icon: TrendingUp,
      color: "bg-gradient-to-br from-indigo-500 to-blue-600"
    },
    {
      value: "courses",
      label: "Course Management",
      description: "Subject & course administration",
      icon: BookOpen,
      color: "bg-gradient-to-br from-cyan-500 to-blue-600"
    },
    {
      value: "timetable",
      label: "Timetable Management",
      description: "Schedule management",
      icon: Calendar,
      color: "bg-gradient-to-br from-emerald-500 to-green-600"
    },
    {
      value: "cd-attendance",
      label: "CD Attendance",
      description: "Attendance recorded by class delegates",
      icon: UserCheck,
      color: "bg-gradient-to-br from-yellow-500 to-orange-600"
    },
    {
      value: "teacher-records",
      label: "Teacher Records",
      description: "View teacher attendance records",
      icon: ClipboardList,
      color: "bg-gradient-to-br from-pink-500 to-rose-600"
    },
    {
      value: "student-attendance",
      label: "Student Attendance",
      description: "View student attendance by teacher & course",
      icon: Users2,
      color: "bg-gradient-to-br from-teal-500 to-cyan-600"
    },
    {
      value: "monitor-records",
      label: "Monitor Records",
      description: "Attendance records taken by monitors",
      icon: Shield,
      color: "bg-gradient-to-br from-purple-500 to-indigo-600"
    },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return <AdminCharts />
      case "users":
        return <UserManagement />
      case "schools":
        return <SchoolManagement />
      case "departments":
        return <DepartmentManagement />
      case "levels":
        return <LevelManagement />
      case "courses":
        return <CourseManagement />
      case "timetable":
        return <TimetableManagement />
      case "cd-attendance":
        return <CDTeacherAttendance />
      case "teacher-records":
        return <TeacherRecords />
      case "student-attendance":
        return <StudentAttendanceView />
      case "monitor-records":
        return <MonitorRecordsView />
      default:
        return <AdminCharts />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Modern Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-white/20 shadow-lg">
        <div className="flex h-16 items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4">
            {isMobile && (
              <Sheet>
                <SheetTrigger asChild>
                  <Button size="icon" variant="ghost" className="lg:hidden">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Toggle Menu</span>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80">
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-2 px-2">
                      <Shield className="h-6 w-6 text-blue-600" />
                      <span className="text-lg font-semibold">Admin Panel</span>
                    </div>
                    <nav className="flex flex-col gap-2">
                      {tabs.map((tab) => {
                        const Icon = tab.icon
                        return (
                          <Button
                            key={tab.value}
                            variant={activeTab === tab.value ? "secondary" : "ghost"}
                            className="justify-start h-auto p-3"
                            onClick={() => setActiveTab(tab.value)}
                          >
                            <div className={`p-2 rounded-lg mr-3 ${tab.color}`}>
                              <Icon className="h-4 w-4 text-white" />
                            </div>
                            <div className="text-left">
                              <div className="font-medium">{tab.label}</div>
                              <div className="text-xs text-muted-foreground">{tab.description}</div>
                            </div>
                          </Button>
                        )
                      })}
                    </nav>
                  </div>
                </SheetContent>
              </Sheet>
            )}

            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Admin Dashboard
                </h1>
                <p className="text-xs text-muted-foreground">
                  {currentTime.toLocaleDateString()} • {currentTime.toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Actions */}
            <div className="hidden md:flex items-center gap-2">
              <Button size="sm" variant="outline" className="gap-2">
                <Search className="h-4 w-4" />
                Search
              </Button>
              <Button size="sm" variant="outline" className="gap-2">
                <Bell className="h-4 w-4" />
                Notifications
              </Button>
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8 ring-2 ring-blue-100">
                <AvatarImage src={user?.photoURL || ""} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs">
                  {user?.displayName?.charAt(0)?.toUpperCase() || "A"}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block">
                <p className="text-sm font-medium">{user?.displayName || "Administrator"}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>

            <Button
              onClick={handleSeedData}
              disabled={seeding}
              size="sm"
              className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              <Database className="h-4 w-4" />
              {seeding ? "Seeding..." : "Seed Data"}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-80 flex-col border-r border-white/20 bg-white/50 backdrop-blur-sm">
          <div className="p-6 border-b border-white/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold">System Overview</h3>
                <p className="text-sm text-muted-foreground">Real-time metrics</p>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-lg border border-green-100">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-green-700">Active</span>
                </div>
                <p className="text-lg font-bold text-green-800">98.5%</p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-3 rounded-lg border border-orange-100">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium text-orange-700">Pending</span>
                </div>
                <p className="text-lg font-bold text-orange-800">12</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.value
                return (
                  <Button
                    key={tab.value}
                    variant={isActive ? "secondary" : "ghost"}
                    className={`w-full justify-start h-auto p-4 transition-all duration-200 ${
                      isActive
                        ? "bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 shadow-sm"
                        : "hover:bg-white/50"
                    }`}
                    onClick={() => setActiveTab(tab.value)}
                  >
                    <div className={`p-2 rounded-lg mr-3 transition-all duration-200 ${tab.color} ${
                      isActive ? "scale-110 shadow-lg" : ""
                    }`}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div className="text-left flex-1">
                      <div className={`font-medium transition-colors ${
                        isActive ? "text-blue-700" : "text-gray-700"
                      }`}>
                        {tab.label}
                      </div>
                      <div className="text-xs text-muted-foreground">{tab.description}</div>
                    </div>
                    {isActive && (
                      <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                    )}
                  </Button>
                )
              })}
            </div>
          </nav>

          {/* Quick Actions Footer */}
          <div className="p-4 border-t border-white/20">
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                Quick Add
              </Button>
              <Button size="sm" variant="outline" className="gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Welcome Section */}
            {activeTab === "overview" && (
              <div className="mb-8">
                <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-2xl p-8 text-white shadow-2xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-bold mb-2">Welcome back, {user?.displayName?.split(' ')[0] || 'Administrator'}!</h2>
                      <p className="text-blue-100 text-lg">Here's what's happening with your system today.</p>
                    </div>
                    <div className="hidden md:flex items-center gap-4">
                      <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                        <div className="text-2xl font-bold">{currentTime.toLocaleTimeString()}</div>
                        <div className="text-sm text-blue-100">Current Time</div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Stats Row */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="h-5 w-5" />
                        <span className="text-sm font-medium">Active Users</span>
                      </div>
                      <div className="text-2xl font-bold">1,247</div>
                      <div className="text-xs text-blue-100">+12% from last month</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Building className="h-5 w-5" />
                        <span className="text-sm font-medium">Schools</span>
                      </div>
                      <div className="text-2xl font-bold">24</div>
                      <div className="text-xs text-blue-100">All operational</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="h-5 w-5" />
                        <span className="text-sm font-medium">Courses</span>
                      </div>
                      <div className="text-2xl font-bold">156</div>
                      <div className="text-xs text-blue-100">Active this semester</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-5 w-5" />
                        <span className="text-sm font-medium">Attendance Rate</span>
                      </div>
                      <div className="text-2xl font-bold">94.2%</div>
                      <div className="text-xs text-blue-100">+2.1% from last week</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Content Area */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              <div className="p-6 lg:p-8">
                {renderContent()}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}