"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { GraduationCap } from "lucide-react"
import AdminDashboard from "@/components/admin-dashboard"
import TeacherDashboard from "@/components/teacher-dashboard"
import AttendanceMonitorDashboard from "@/components/attendance-monitor-dashboard"
import ClassDelegateDashboard from "@/components/class-delegate-dashboard"
import LoginForm from "@/components/login-form"
import SignupForm from "@/components/signup-form"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"

// Mock user data - in real app, this would come from Firebase Auth
const mockUsers = {
  admin: {
    id: "admin1",
    name: "Dr. Sarah Johnson",
    role: "admin",
    email: "admin@university.edu",
  },
  teacher: {
    id: "teacher1",
    name: "Prof. Michael Chen",
    role: "teacher",
    email: "mchen@university.edu",
    department: "Computer Science",
    school: "School of Engineering",
  },
  monitor: {
    id: "monitor1",
    name: "Alice Williams",
    role: "attendance_monitor",
    email: "awilliams@university.edu",
  },
  delegate: {
    id: "delegate1",
    name: "John Smith",
    role: "class_delegate",
    email: "jsmith@student.university.edu",
    class: "CS-2024-A",
  },
}

export default async function AttendanceSystem() {
  const cookieStore = cookies()
  const session = cookieStore.get("__session") // Replace with your actual session cookie name if applicable

  if (session) {
    // If a session exists, redirect to the main dashboard
    redirect("/dashboard")
  } else {
    // If no session, redirect to the login page
    redirect("/login")
  }

  const [currentUser, setCurrentUser] = useState(null)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showSignup, setShowSignup] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleLogin = (userType: string) => {
    setCurrentUser(mockUsers[userType])
  }

  const handleLogout = () => {
    setCurrentUser(null)
  }

  const handleSignup = (userData: any) => {
    // In a real app, this would save to Firebase
    console.log("New user registered:", userData)
    // For demo, automatically log them in
    const mockUser = {
      id: userData.id,
      name: `${userData.firstName} ${userData.lastName}`,
      role: userData.role,
      email: userData.email,
      department: userData.department,
      school: userData.school,
      class: userData.class,
    }
    setCurrentUser(mockUser)
  }

  if (!currentUser) {
    if (showSignup) {
      return <SignupForm onSignup={handleSignup} onBackToLogin={() => setShowSignup(false)} />
    }
    return <LoginForm onLogin={handleLogin} onShowSignup={() => setShowSignup(true)} />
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
      default:
        return <div>Invalid role</div>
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
              <div className="text-sm font-medium text-white">{currentUser.name}</div>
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
