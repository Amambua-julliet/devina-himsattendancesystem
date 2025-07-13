"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GraduationCap, Users, UserCheck, Monitor, Shield } from "lucide-react"

interface LoginFormProps {
  onLogin: (userType: string) => void
  onShowSignup: () => void
}

export default function LoginForm({ onLogin, onShowSignup }: LoginFormProps) {
  const [selectedRole, setSelectedRole] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const roles = [
    { value: "admin", label: "Administrator", icon: Shield, description: "Full system access" },
    { value: "teacher", label: "Teacher", icon: Users, description: "Take student attendance" },
    { value: "monitor", label: "Attendance Monitor", icon: Monitor, description: "Monitor all attendance" },
    { value: "delegate", label: "Class Delegate", icon: UserCheck, description: "Mark teacher attendance" },
  ]

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedRole) {
      onLogin(selectedRole)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-0">
        <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <div className="flex justify-center mb-4">
            <GraduationCap className="h-12 w-12 text-white" />
          </div>
          <CardTitle className="text-2xl text-white">AttendanceHub</CardTitle>
          <CardDescription className="text-blue-100">Comprehensive Attendance Management System</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="border-blue-200 focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="border-blue-200 focus:border-blue-500"
              />
            </div>

            <div className="space-y-2">
              <Label>Role (Demo Selection)</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      <div className="flex items-center space-x-2">
                        <role.icon className="h-4 w-4 text-blue-600" />
                        <span>{role.label}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedRole && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">{roles.find((r) => r.value === selectedRole)?.description}</p>
              </div>
            )}

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={!selectedRole}>
              Sign In
            </Button>
          </form>

          <div className="text-center space-y-2">
            <p className="text-sm text-gray-600">
              Don't have an account?{" "}
              <button type="button" onClick={onShowSignup} className="text-blue-600 hover:text-blue-700 font-medium">
                Sign up here
              </button>
            </p>
            <div className="text-xs text-gray-500">Demo Mode - Select any role to explore the system</div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
