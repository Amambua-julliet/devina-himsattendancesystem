// components/signup-form.tsx
"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { registerUser, type UserProfile } from "@/lib/firebase-auth"
import { toast } from "@/components/ui/use-toast"
import type { UserRole, School, Department } from "@/types/user"
import { getAllSchools, getAllDepartments } from "@/lib/firebase-firestore"
import { Loader2 } from "lucide-react"

export default function SignupForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [role, setRole] = useState<UserRole | "">("")
  const [school, setSchool] = useState("")
  const [department, setDepartment] = useState("")
  const [employeeId, setEmployeeId] = useState("")
  const [matriculeNumber, setMatriculeNumber] = useState("")
  const [className, setClassName] = useState("") // Renamed from 'class'
  const [phone, setPhone] = useState("")
  const [address, setAddress] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")

  const [schools, setSchools] = useState<School[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [filteredDepartments, setFilteredDepartments] = useState<Department[]>([])

  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const fetchSchoolsAndDepartments = async () => {
      const schoolsResult = await getAllSchools()
      if (schoolsResult.success && schoolsResult.data) {
        setSchools(schoolsResult.data)
      } else {
        toast({
          title: "Error",
          description: schoolsResult.error || "Failed to load schools.",
          variant: "destructive",
        })
      }

      const departmentsResult = await getAllDepartments()
      if (departmentsResult.success && departmentsResult.data) {
        setDepartments(departmentsResult.data)
      } else {
        toast({
          title: "Error",
          description: departmentsResult.error || "Failed to load departments.",
          variant: "destructive",
        })
      }
    }
    fetchSchoolsAndDepartments()
  }, [])

  useEffect(() => {
    if (school && departments.length > 0) {
      setFilteredDepartments(departments.filter((dept) => dept.schoolName === school))
      setDepartment("") // Reset department when school changes
    } else {
      setFilteredDepartments([])
    }
  }, [school, departments])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match.",
        variant: "destructive",
      })
      return
    }

    if (!role) {
      toast({
        title: "Role Required",
        description: "Please select your role.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)

    const userData: Omit<UserProfile, "uid" | "createdAt" | "updatedAt"> & { password: string } = {
      email,
      password,
      firstName,
      lastName,
      role: role as UserRole,
      isApproved: false,
      isActive: true,
    }

    // Add role-specific fields
    if (role === "teacher" || role === "attendance_monitor" || role === "class_delegate") {
      userData.employeeId = employeeId
      userData.school = school
      if (role === "teacher") {
        userData.department = department
      }
      if (role === "class_delegate") {
        userData.className = className
      }
    } else if (role === "student") {
      userData.matriculeNumber = matriculeNumber
      userData.school = school
      userData.department = department
    }

    // Add common optional fields
    if (phone) userData.phone = phone
    if (address) userData.address = address
    if (dateOfBirth) userData.dateOfBirth = new Date(dateOfBirth)

    const result = await registerUser(userData)
    setLoading(false)

    if (result.success) {
      toast({
        title: "Registration Successful",
        description:
          "Your account has been created and is pending admin approval. Please check your email for verification.",
      })
      router.push("/login") // Redirect to login page after successful signup
    } else {
      toast({
        title: "Registration Failed",
        description: result.error || "An unexpected error occurred.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-950 py-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-3xl font-bold">Sign Up</CardTitle>
          <CardDescription>Create your account to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="m@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select value={role} onValueChange={(value: UserRole) => setRole(value)}>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">Administrator</SelectItem>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="attendance_monitor">Attendance Monitor</SelectItem>
                  <SelectItem value="class_delegate">Class Delegate</SelectItem>
                  <SelectItem value="student">Student</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(role === "teacher" ||
              role === "attendance_monitor" ||
              role === "class_delegate" ||
              role === "student") && (
              <div className="space-y-2">
                <Label htmlFor="school">School</Label>
                <Select value={school} onValueChange={setSchool}>
                  <SelectTrigger id="school">
                    <SelectValue placeholder="Select your school" />
                  </SelectTrigger>
                  <SelectContent>
                    {schools.map((s) => (
                      <SelectItem key={s.id} value={s.name}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {(role === "teacher" || role === "student") && (
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={department}
                  onValueChange={setDepartment}
                  disabled={!school || filteredDepartments.length === 0}
                >
                  <SelectTrigger id="department">
                    <SelectValue placeholder="Select your department" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredDepartments.map((d) => (
                      <SelectItem key={d.id} value={d.name}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {(role === "teacher" || role === "attendance_monitor" || role === "class_delegate") && (
              <div className="space-y-2">
                <Label htmlFor="employeeId">Employee ID</Label>
                <Input id="employeeId" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} />
              </div>
            )}

            {role === "student" && (
              <div className="space-y-2">
                <Label htmlFor="matriculeNumber">Matricule Number</Label>
                <Input
                  id="matriculeNumber"
                  value={matriculeNumber}
                  onChange={(e) => setMatriculeNumber(e.target.value)}
                />
              </div>
            )}

            {role === "class_delegate" && (
              <div className="space-y-2">
                <Label htmlFor="className">Class Represented</Label>
                <Input
                  id="className"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="e.g., 10th Grade A"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone (Optional)</Label>
                <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">Date of Birth (Optional)</Label>
                <Input
                  id="dateOfBirth"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address (Optional)</Label>
              <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Sign Up
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{" "}
            <Link href="/login" className="underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
