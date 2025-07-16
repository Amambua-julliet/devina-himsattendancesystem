"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserManagement } from "./admin/user-management"
import { SchoolManagement } from "./admin/school-management"
import { DepartmentManagement } from "./admin/department-management"
import { CourseManagement } from "./admin/course-management"
import AttendanceCharts from "./attendance-charts"
import { Button } from "@/components/ui/button"
import { logoutUser } from "@/lib/firebase-auth"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

export default function AdminDashboard() {
  const router = useRouter()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState("overview")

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

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 justify-between">
        <h1 className="text-xl font-semibold">Admin Dashboard</h1>
        <Button onClick={handleLogout} variant="outline">
          Logout
        </Button>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-10">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="schools">Schools</TabsTrigger>
            <TabsTrigger value="departments">Departments</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Dashboard Overview</CardTitle>
                <CardDescription>Summary of key metrics and recent activities.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <AttendanceCharts />
                {/* Add more overview components here */}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="users" className="mt-4">
            <UserManagement />
          </TabsContent>
          <TabsContent value="schools" className="mt-4">
            <SchoolManagement />
          </TabsContent>
          <TabsContent value="departments" className="mt-4">
            <DepartmentManagement />
          </TabsContent>
          <TabsContent value="courses" className="mt-4">
            <CourseManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
