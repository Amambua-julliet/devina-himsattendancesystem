"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import {
  Users,
  Building,
  BookOpen,
  GraduationCap,
  UserCheck,
  AlertCircle,
  TrendingUp,
  Calendar,
  Settings,
  BarChart3,
  Loader2,
} from "lucide-react"
import { getDashboardStats } from "@/lib/firebase-admin"
import UserManagement from "./admin/user-management"
import SchoolManagement from "./admin/school-management"

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    loadDashboardStats()
  }, [])

  const loadDashboardStats = async () => {
    setIsLoading(true)
    try {
      const result = await getDashboardStats()
      if (result.success) {
        setStats(result.stats)
      } else {
        toast({
          title: "Error loading dashboard",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error loading dashboard stats:", error)
      toast({
        title: "Error loading dashboard",
        description: "Failed to load dashboard statistics. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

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
          {isLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : value}
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Administrator Dashboard</h1>
                <p className="text-gray-600 mt-1">Manage the entire attendance system</p>
              </div>
              <div className="flex items-center space-x-4">
                <Badge className="bg-purple-600 text-white px-3 py-1">Administrator</Badge>
                <Button
                  onClick={loadDashboardStats}
                  variant="outline"
                  className="border-blue-300 text-blue-700 hover:bg-blue-50 bg-transparent"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <TrendingUp className="h-4 w-4 mr-2" />
                  )}
                  Refresh Data
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border border-gray-200 shadow-sm">
            <TabsTrigger value="overview" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <BarChart3 className="h-4 w-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Users className="h-4 w-4 mr-2" />
              User Management
            </TabsTrigger>
            <TabsTrigger value="schools" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Building className="h-4 w-4 mr-2" />
              Schools
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Schools"
                value={stats?.schoolCount || 0}
                icon={Building}
                description="Active schools"
                color="blue"
              />
              <StatCard
                title="Departments"
                value={stats?.departmentCount || 0}
                icon={BookOpen}
                description="All departments"
                color="green"
              />
              <StatCard
                title="Teachers"
                value={stats?.teacherCount || 0}
                icon={GraduationCap}
                description="Registered teachers"
                color="purple"
              />
              <StatCard
                title="Students"
                value={stats?.studentCount || 0}
                icon={Users}
                description="Enrolled students"
                color="orange"
              />
            </div>

            {/* Attendance Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="shadow-lg border-green-100">
                <CardHeader className="bg-gradient-to-r from-green-50 to-green-100 border-b border-green-200">
                  <CardTitle className="text-green-900 flex items-center">
                    <UserCheck className="h-5 w-5 mr-2" />
                    Today's Attendance
                  </CardTitle>
                  <CardDescription className="text-green-700">Current attendance statistics</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  {isLoading ? (
                    <div className="flex justify-center items-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-green-600" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Present</span>
                        <span className="font-semibold text-green-600">{stats?.todayAttendance?.present || 0}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Absent</span>
                        <span className="font-semibold text-red-600">{stats?.todayAttendance?.absent || 0}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Total Records</span>
                        <span className="font-semibold text-gray-900">{stats?.todayAttendance?.total || 0}</span>
                      </div>
                      <div className="pt-4 border-t">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Attendance Rate</span>
                          <Badge
                            className={`${
                              Number.parseFloat(stats?.todayAttendance?.rate || 0) >= 80
                                ? "bg-green-600"
                                : Number.parseFloat(stats?.todayAttendance?.rate || 0) >= 60
                                  ? "bg-yellow-600"
                                  : "bg-red-600"
                            } text-white`}
                          >
                            {stats?.todayAttendance?.rate || 0}%
                          </Badge>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="shadow-lg border-amber-100">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-amber-100 border-b border-amber-200">
                  <CardTitle className="text-amber-900 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    System Alerts
                  </CardTitle>
                  <CardDescription className="text-amber-700">Important notifications</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                      <AlertCircle className="h-4 w-4 text-yellow-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-yellow-800">Pending User Approvals</p>
                        <p className="text-xs text-yellow-600">Review and approve new user registrations</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-md">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-800">Semester Management</p>
                        <p className="text-xs text-blue-600">Configure active semester settings</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-md">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-green-800">System Performance</p>
                        <p className="text-xs text-green-600">All systems operating normally</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="shadow-lg border-gray-100">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <CardTitle className="text-gray-900">Quick Actions</CardTitle>
                <CardDescription className="text-gray-700">Common administrative tasks</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button
                    className="bg-blue-600 hover:bg-blue-700 text-white h-auto py-4"
                    onClick={() => setActiveTab("users")}
                  >
                    <div className="text-center">
                      <Users className="h-6 w-6 mx-auto mb-2" />
                      <div className="font-medium">Manage Users</div>
                      <div className="text-xs opacity-90">Approve, deactivate users</div>
                    </div>
                  </Button>

                  <Button
                    className="bg-green-600 hover:bg-green-700 text-white h-auto py-4"
                    onClick={() => setActiveTab("schools")}
                  >
                    <div className="text-center">
                      <Building className="h-6 w-6 mx-auto mb-2" />
                      <div className="font-medium">Manage Schools</div>
                      <div className="text-xs opacity-90">Add, edit schools</div>
                    </div>
                  </Button>

                  <Button
                    className="bg-purple-600 hover:bg-purple-700 text-white h-auto py-4"
                    onClick={() => setActiveTab("settings")}
                  >
                    <div className="text-center">
                      <Settings className="h-6 w-6 mx-auto mb-2" />
                      <div className="font-medium">System Settings</div>
                      <div className="text-xs opacity-90">Configure system</div>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <UserManagement />
          </TabsContent>

          <TabsContent value="schools">
            <SchoolManagement />
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card className="shadow-lg border-gray-100">
              <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <CardTitle className="text-gray-900">System Settings</CardTitle>
                <CardDescription className="text-gray-700">Configure system-wide settings</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="text-center py-8 text-gray-500">
                  <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>System settings panel coming soon...</p>
                  <p className="text-sm">Configure semester management, notifications, and more.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
