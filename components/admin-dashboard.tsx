"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import UserManagement from "./admin/user-management"
import SchoolManagement from "./admin/school-management"
import DepartmentManagement from "./admin/department-management"
import  CourseManagement  from "@/components/admin/course-management"
import AdminCharts from "./admin/admin-charts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useIsMobile } from "@/hooks/use-mobile"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"
import { seedDatabase } from "@/app/actions/seed-data" // Import the server action
import { useToast } from "@/hooks/use-toast" // Import useToast

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const isMobile = useIsMobile()
  const { toast } = useToast()
  const [seeding, setSeeding] = useState(false)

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
    { value: "overview", label: "Overview & Charts" },
    { value: "users", label: "User Management" },
    { value: "schools", label: "School Management" },
    { value: "departments", label: "Department Management" },
    { value: "courses", label: "Course Management" },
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
      case "courses":
        return <CourseManagement />
      default:
        return <AdminCharts />
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent lg:h-20">
        <div className="flex items-center gap-2">
          {isMobile && (
            <Sheet>
              <SheetTrigger asChild>
                <Button size="icon" variant="outline" className="sm:hidden bg-transparent">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="sm:max-w-xs">
                <nav className="grid gap-6 text-lg font-medium">
                  {tabs.map((tab) => (
                    <a
                      key={tab.value}
                      href="#"
                      className={`flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground ${
                        activeTab === tab.value ? "font-bold text-primary" : ""
                      }`}
                      onClick={() => {
                        setActiveTab(tab.value)
                      }}
                    >
                      {tab.label}
                    </a>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          )}
          <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        </div>
        <div className="ml-auto">
          <Button onClick={handleSeedData} disabled={seeding}>
            {seeding ? "Seeding..." : "Seed Database"}
          </Button>
        </div>
      </header>
      <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
        <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-1">
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base font-normal">Admin Navigation</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                orientation="vertical"
                className="flex flex-col space-y-2"
              >
                <TabsList className="flex flex-col items-start h-auto p-0">
                  {tabs.map((tab) => (
                    <TabsTrigger
                      key={tab.value}
                      value={tab.value}
                      className="w-full text-left px-4 py-2 data-[state=active]:bg-muted data-[state=active]:shadow-none"
                    >
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
          <Card>
            <CardContent className="p-0">{renderContent()}</CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}