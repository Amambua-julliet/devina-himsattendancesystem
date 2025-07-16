"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { GraduationCap, Users, UserCheck, Monitor, Shield, ArrowLeft, Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { createUser } from "@/lib/firebase-auth"
import { toast } from "@/hooks/use-toast"

interface SignupFormProps {
  onSignup: (userData: any) => void
  onBackToLogin: () => void
}

export default function SignupForm({ onSignup, onBackToLogin }: SignupFormProps) {
  const [selectedRole, setSelectedRole] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    matriculeNumber: "",
    department: "",
    school: "",
    employeeId: "",
    class: "",
    address: "",
    dateOfBirth: "",
  })

  const [errors, setErrors] = useState({})

  const roles = [
    { value: "admin", label: "Administrator", icon: Shield, description: "Full system access and management" },
    { value: "teacher", label: "Teacher", icon: Users, description: "Take student attendance and manage classes" },
    {
      value: "monitor",
      label: "Attendance Monitor",
      icon: Monitor,
      description: "Monitor and oversee all attendance activities",
    },
    {
      value: "delegate",
      label: "Class Delegate",
      icon: UserCheck,
      description: "Mark teacher attendance and assist with class management",
    },
  ]

  const schools = [
    "School of Engineering",
    "School of Medicine",
    "School of Business",
    "School of Arts and Sciences",
    "School of Law",
    "School of Education",
  ]

  const departments = {
    "School of Engineering": [
      "Computer Science",
      "Electrical Engineering",
      "Mechanical Engineering",
      "Civil Engineering",
    ],
    "School of Medicine": ["General Medicine", "Surgery", "Pediatrics", "Cardiology"],
    "School of Business": ["Accounting", "Marketing", "Finance", "Management"],
    "School of Arts and Sciences": ["Mathematics", "Physics", "Chemistry", "Biology", "English", "History"],
    "School of Law": ["Constitutional Law", "Criminal Law", "Corporate Law"],
    "School of Education": ["Elementary Education", "Secondary Education", "Special Education"],
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    // Basic validation
    if (!formData.firstName.trim()) newErrors.firstName = "First name is required"
    if (!formData.lastName.trim()) newErrors.lastName = "Last name is required"
    if (!formData.email.trim()) newErrors.email = "Email is required"
    if (!formData.password) newErrors.password = "Password is required"
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = "Passwords do not match"
    if (!selectedRole) newErrors.role = "Please select a role"

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (formData.email && !emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    // Password strength
    if (formData.password && formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters"
    }

    // Role-specific validation
    if (selectedRole === "teacher" || selectedRole === "monitor") {
      if (!formData.department) newErrors.department = "Department is required"
      if (!formData.school) newErrors.school = "School is required"
      if (!formData.employeeId) newErrors.employeeId = "Employee ID is required"
    }

    if (selectedRole === "delegate") {
      if (!formData.matriculeNumber) newErrors.matriculeNumber = "Matricule number is required"
      if (!formData.class) newErrors.class = "Class is required"
      if (!formData.department) newErrors.department = "Department is required"
      if (!formData.school) newErrors.school = "School is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)

    try {
      const userData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        role: selectedRole as "admin" | "teacher" | "monitor" | "delegate",
        department: formData.department,
        school: formData.school,
        employeeId: formData.employeeId,
        matriculeNumber: formData.matriculeNumber,
        class: formData.class,
        phone: formData.phone,
        address: formData.address,
        dateOfBirth: formData.dateOfBirth,
      }

      const result = await createUser(userData, formData.password)

      if (result.success) {
        toast({
          title: "Account created successfully!",
          description:
            selectedRole === "admin"
              ? "You can now sign in to your account."
              : "Your account is pending approval. You'll be notified once approved.",
        })
        onSignup(result.user)
      } else {
        toast({
          title: "Error creating account",
          description: result.error,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error creating account",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const renderRoleSpecificFields = () => {
    switch (selectedRole) {
      case "admin":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  value={formData.employeeId}
                  onChange={(e) => handleInputChange("employeeId", e.target.value)}
                  placeholder="Enter employee ID"
                  className="border-blue-200 focus:border-blue-500"
                />
                {errors.employeeId && <p className="text-sm text-red-500">{errors.employeeId}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="Enter phone number"
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )

      case "teacher":
      case "monitor":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="school">School</Label>
                <Select value={formData.school} onValueChange={(value) => handleInputChange("school", value)}>
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue placeholder="Select school" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools.map((school) => (
                      <SelectItem key={school} value={school}>
                        {school}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.school && <p className="text-sm text-red-500">{errors.school}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => handleInputChange("department", value)}
                  disabled={!formData.school}
                >
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.school &&
                      departments[formData.school]?.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {errors.department && <p className="text-sm text-red-500">{errors.department}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input
                  id="employeeId"
                  value={formData.employeeId}
                  onChange={(e) => handleInputChange("employeeId", e.target.value)}
                  placeholder="Enter employee ID"
                  className="border-blue-200 focus:border-blue-500"
                />
                {errors.employeeId && <p className="text-sm text-red-500">{errors.employeeId}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="Enter phone number"
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        )

      case "delegate":
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="matriculeNumber">Matricule Number</Label>
                <Input
                  id="matriculeNumber"
                  value={formData.matriculeNumber}
                  onChange={(e) => handleInputChange("matriculeNumber", e.target.value)}
                  placeholder="Enter matricule number"
                  className="border-blue-200 focus:border-blue-500"
                />
                {errors.matriculeNumber && <p className="text-sm text-red-500">{errors.matriculeNumber}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="class">Class</Label>
                <Input
                  id="class"
                  value={formData.class}
                  onChange={(e) => handleInputChange("class", e.target.value)}
                  placeholder="e.g., CS-2024-A"
                  className="border-blue-200 focus:border-blue-500"
                />
                {errors.class && <p className="text-sm text-red-500">{errors.class}</p>}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="school">School</Label>
                <Select value={formData.school} onValueChange={(value) => handleInputChange("school", value)}>
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue placeholder="Select school" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools.map((school) => (
                      <SelectItem key={school} value={school}>
                        {school}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.school && <p className="text-sm text-red-500">{errors.school}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => handleInputChange("department", value)}
                  disabled={!formData.school}
                >
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.school &&
                      departments[formData.school]?.map((dept) => (
                        <SelectItem key={dept} value={dept}>
                          {dept}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {errors.department && <p className="text-sm text-red-500">{errors.department}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="Enter phone number"
                className="border-blue-200 focus:border-blue-500"
              />
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl border-0">
        <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
          <div className="flex items-center justify-between mb-4">
            <Button variant="ghost" size="sm" onClick={onBackToLogin} className="text-white hover:bg-blue-500 p-2">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex justify-center">
              <GraduationCap className="h-12 w-12 text-white" />
            </div>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
          <CardTitle className="text-2xl text-white">Create Account</CardTitle>
          <CardDescription className="text-blue-100">Join AttendanceHub - Register for your role</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 p-6 max-h-[70vh] overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection */}
            <div className="space-y-2">
              <Label>Select Your Role</Label>
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="border-blue-200 focus:border-blue-500">
                  <SelectValue placeholder="Choose your role in the system" />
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
              {errors.role && <p className="text-sm text-red-500">{errors.role}</p>}
            </div>

            {selectedRole && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center space-x-2 mb-2">
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    {roles.find((r) => r.value === selectedRole)?.label}
                  </Badge>
                </div>
                <p className="text-sm text-blue-800">{roles.find((r) => r.value === selectedRole)?.description}</p>
              </div>
            )}

            {/* Basic Information */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange("firstName", e.target.value)}
                  placeholder="Enter first name"
                  className="border-blue-200 focus:border-blue-500"
                />
                {errors.firstName && <p className="text-sm text-red-500">{errors.firstName}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange("lastName", e.target.value)}
                  placeholder="Enter last name"
                  className="border-blue-200 focus:border-blue-500"
                />
                {errors.lastName && <p className="text-sm text-red-500">{errors.lastName}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="Enter your email address"
                className="border-blue-200 focus:border-blue-500"
              />
              {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                  placeholder="Create a password"
                  className="border-blue-200 focus:border-blue-500"
                />
                {errors.password && <p className="text-sm text-red-500">{errors.password}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                  placeholder="Confirm your password"
                  className="border-blue-200 focus:border-blue-500"
                />
                {errors.confirmPassword && <p className="text-sm text-red-500">{errors.confirmPassword}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                className="border-blue-200 focus:border-blue-500"
              />
            </div>

            {/* Role-specific fields */}
            {selectedRole && renderRoleSpecificFields()}

            <div className="space-y-2">
              <Label htmlFor="address">Address (Optional)</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange("address", e.target.value)}
                placeholder="Enter your address"
                className="border-blue-200 focus:border-blue-500"
                rows={3}
              />
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <button type="button" onClick={onBackToLogin} className="text-blue-600 hover:text-blue-700 font-medium">
                Sign in here
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
