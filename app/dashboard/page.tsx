"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import AdminDashboard from "@/components/admin-dashboard"
import TeacherDashboard from "@/components/teacher-dashboard"
import AttendanceMonitorDashboard from "@/components/attendance-monitor-dashboard"
import ClassDelegateDashboard from "@/components/class-delegate-dashboard"
import StudentDashboard from "@/components/student-dashboard"
import { Button } from "@/components/ui/button"

import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { CircleUser, LogOut, Settings, User } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function DashboardPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, userProfile, loading: authLoading, logout } = useAuth()
  const { toast } = useToast()

  const [activeTab, setActiveTab] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading) {
      const tab = searchParams.get("tab")
      if (tab) {
        setActiveTab(tab)
      } else if (userProfile) {
        // Default to user's role if no tab is specified
        setActiveTab(userProfile.role)
      } else {
        router.push("/login")
      }
    }
  }, [userProfile, authLoading, searchParams, router])

  const handleLogout = async () => {
    try {
      await logout()
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      })
      router.push("/login")
    } catch (error: any) {
      toast({
        title: "Logout Failed",
        description: error.message || "An unexpected error occurred.",
        variant: "destructive",
      })
    }
  }

  if (authLoading || activeTab === null) {
    return (
      <div className="flex min-h-screen items-center justify-center gradient-bg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Dashboard</h2>
          <p className="text-gray-600">Please wait while we prepare your dashboard...</p>
        </div>
      </div>
    )
  }

  const renderDashboard = () => {
    switch (activeTab) {
      case "admin":
        return userProfile?.role === "admin" ? <AdminDashboard /> : <AccessDenied />
      case "teacher":
        return userProfile?.role === "teacher" ? <TeacherDashboard /> : <AccessDenied />
      case "attendance_monitor":
        return userProfile?.role === "attendance_monitor" ? <AttendanceMonitorDashboard /> : <AccessDenied />
      case "class_delegate":
        return userProfile?.role === "class_delegate" ? <ClassDelegateDashboard /> : <AccessDenied />
      case "student":
        return userProfile?.role === "student" ? <StudentDashboard /> : <AccessDenied />
      default:
        return <RoleNotRecognized />
    }
  }

  const formatRole = (role: string) => {
    return role.replace(/_/g, " ").replace(/\b\w/g, (char: string) => char.toUpperCase())
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-gray-50">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-6 shadow-sm">
        <div className="flex-grow">
          <h1 className="text-2xl font-bold text-gray-900">
            {userProfile?.displayName ? `${userProfile.displayName}'s Dashboard` : "Dashboard"}
          </h1>
          {userProfile && (
            <p className="text-sm text-gray-600">
              Role: <span className="font-medium text-blue-600">{formatRole(userProfile.role)}</span>
            </p>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full h-10 w-10">
              <Avatar className="h-8 w-8">
                <AvatarImage src={userProfile?.photoURL || "/placeholder-user.jpg"} alt={userProfile?.displayName || "User"} />
                <AvatarFallback className="bg-blue-100 text-blue-600">
                  {userProfile?.displayName ? userProfile.displayName.charAt(0).toUpperCase() : <CircleUser className="h-4 w-4" />}
                </AvatarFallback>
              </Avatar>
              <span className="sr-only">Toggle user menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{userProfile?.displayName || "User"}</p>
                <p className="text-xs leading-none text-muted-foreground">{userProfile?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push("/profile")}>
              <User className="mr-2 h-4 w-4" />
              <span>Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Logout</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <main className="flex flex-1 flex-col gap-6 p-6 md:gap-8 md:p-8">
        {renderDashboard()}
      </main>
    </div>
  )
}

function AccessDenied() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 mb-4">
          <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Access Denied</h3>
        <p className="text-gray-600">You don't have permission to access this dashboard.</p>
      </div>
    </div>
  )
}

function RoleNotRecognized() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 mb-4">
          <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Role Not Recognized</h3>
        <p className="text-gray-600">Please select a valid dashboard or contact your administrator.</p>
      </div>
    </div>
  )
}
