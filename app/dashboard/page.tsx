// app/dashboard/page.tsx
"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { onAuthStateChanged, auth, logoutUser, getUserProfile } from "@/lib/firebase-auth"
import type { UserProfile } from "@/types/user"
import AdminDashboard from "@/components/admin-dashboard"
import TeacherDashboard from "@/components/teacher-dashboard"
import AttendanceMonitorDashboard from "@/components/attendance-monitor-dashboard"
import ClassDelegateDashboard from "@/components/class-delegate-dashboard"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { GraduationCap } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import Loader2 from "@/components/loader2" // Import Loader2 component

export default function DashboardPage() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentTime, setCurrentTime] = useState(new Date())
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const profileResult = await getUserProfile(user.uid)
        if (profileResult.success && profileResult.userProfile) {
          if (!profileResult.userProfile.isApproved) {
            toast({
              title: "Account Pending Approval",
              description: "Your account is pending admin approval. Please try again later.",
              variant: "destructive",
            })
            await logoutUser() // Log out unapproved user
            router.push("/login")
            return
          }
          setCurrentUser(profileResult.userProfile)
        } else {
          toast({
            title: "Profile Error",
            description: profileResult.error || "Failed to load user profile.",
            variant: "destructive",
          })
          await logoutUser()
          router.push("/login")
        }
      } else {
        setCurrentUser(null)
        router.push("/login")
      }
      setLoading(false)
    })

    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => {
      unsubscribe()
      clearInterval(timer)
    }
  }, [router])

  const handleLogout = async () => {
    setLoading(true)
    const result = await logoutUser()
    if (result.success) {
      toast({ title: "Logged Out", description: "You have been successfully logged out." })
      router.push("/login")
    } else {
      toast({
        title: "Logout Failed",
        description: result.error || "An error occurred during logout.",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-950">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <p className="ml-2 text-lg text-gray-700">Loading dashboard...</p>
      </div>
    )
  }

  if (!currentUser) {
    // Should be redirected by useEffect, but as a fallback
    return null
  }

  const renderDashboard = () => {
    switch (currentUser.role) {
      case "admin":
        return <AdminDashboard user={currentUser} />
      case "teacher":
        return <TeacherDashboard user={currentUser} />
      case "attendance_monitor":
        return <AttendanceMonitorDashboard user={currentUser} />
      case "class_delegate":
        return <ClassDelegateDashboard user={currentUser} />
      case "student":
        return (
          <div className="p-4">
            <h2 className="text-3xl font-bold mb-6">Student Dashboard</h2>
            <p>
              Welcome, {currentUser.firstName} {currentUser.lastName}! Your account is active.
            </p>
            {/* Add student-specific content here */}
          </div>
        )
      default:
        return <div>Invalid role or dashboard not implemented for this role.</div>
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 shadow-lg border-b border-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <GraduationCap className="h-8 w-8 text-white" />
                <h1 className="text-xl font-bold text-white">AttendanceHub</h1>
              </div>
              <Badge variant="secondary" className="capitalize bg-blue-100 text-blue-800 border-blue-200">
                {currentUser.role.replace("_", " ")}
              </Badge>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-sm text-blue-100">{currentTime.toLocaleString()}</div>
              <div className="text-sm font-medium text-white">
                {currentUser.firstName} {currentUser.lastName}
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleLogout}
                className="bg-white text-blue-600 hover:bg-blue-50"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-gray-50 min-h-screen">{renderDashboard()}</main>
    </div>
  )
}
