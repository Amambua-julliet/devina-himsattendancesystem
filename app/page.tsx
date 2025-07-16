"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { onAuthChange } from "@/lib/firebase-auth"
import { getUserProfileById } from "@/lib/firebase-firestore"
import type { UserProfile } from "@/types/user"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"

export default function HomePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthChange(async (user) => {
      if (user) {
        try {
          const userProfile: UserProfile | null = await getUserProfileById(user.uid)
          if (userProfile) {
            // Redirect based on role
            switch (userProfile.role) {
              case "admin":
                router.push("/dashboard?tab=overview")
                break
              case "teacher":
                router.push("/dashboard?tab=record")
                break
              case "attendance_monitor":
                router.push("/dashboard?tab=overview")
                break
              case "class_delegate":
                router.push("/dashboard?tab=record")
                break
              case "student":
                router.push("/dashboard") // Student dashboard
                break
              default:
                router.push("/login") // Fallback
                break
            }
          } else {
            // User exists in Auth but not in Firestore, redirect to login to handle profile creation/sync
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
        // No user is logged in, redirect to login page
        router.push("/login")
        setLoading(false)
      }
    })

    return () => unsubscribe() // Cleanup subscription on component unmount
  }, [router, toast])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Loading...</p>
      </div>
    )
  }

  return null // Or a simple loading spinner
}
