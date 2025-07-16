"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { onAuthChange } from "@/lib/firebase-auth"
import { getUserProfileById } from "@/lib/firebase-firestore"
import type { UserProfile } from "@/types/user"
import { useToast } from "@/hooks/use-toast"
import AdminDashboard from "@/components/admin-dashboard"
import TeacherDashboard from "@/components/teacher-dashboard"
import AttendanceMonitorDashboard from "@/components/attendance-monitor-dashboard"
import ClassDelegateDashboard from "@/components/class-delegate-dashboard"
import StudentDashboard from "@/components/student-dashboard" // Assuming you have this component
import { Loader2 } from "lucide-react"

export default function DashboardPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const initialTab = searchParams.get("tab") || "overview" // Get initial tab from URL
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const unsubscribe = onAuthChange(async (user) => {
      if (user) {
        try {
          const userProfile = await getUserProfileById(user.uid)
          if (userProfile) {
            setCurrentUserProfile(userProfile)
          } else {
            toast({
              title: "Profile Missing",
              description: "Your user profile could not be found. Please log in again.",
              variant: "destructive",
            })
            router.push("/login")
          }
        } catch (error: any) {
          console.error("Error fetching user profile:", error)
          toast({
            title: "Authentication Error",
            description: error.message || "Failed to retrieve user profile. Please try again.",
            variant: "destructive",
          })
          router.push("/login")
        } finally {
          setLoading(false)
        }
      } else {
        router.push("/login")
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [router, toast])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Loading dashboard...</p>
      </div>
    )
  }

  if (!currentUserProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center text-red-500">
        Error: User profile not found or unauthorized access.
      </div>
    )
  }

  // Render dashboard based on user role
  switch (currentUserProfile.role) {
    case "admin":
      return <AdminDashboard />
    case "teacher":
      return <TeacherDashboard />
    case "attendance_monitor":
      return <AttendanceMonitorDashboard />
    case "class_delegate":
      return <ClassDelegateDashboard />
    case "student":
      return <StudentDashboard />
    default:
      return <div className="flex min-h-screen items-center justify-center text-red-500">Unauthorized role.</div>
  }
}
