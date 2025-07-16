"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building, Users, GraduationCap, Plus, Edit, Trash2, Calendar, BarChart3Icon as Diagram3, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import AttendanceCharts from "@/components/attendance-charts"
import UseCaseDiagram from "@/components/use-case-diagram"
import { 
  getUsersByRole, 
  approveUser, 
  deactivateUser, 
  getSchools, 
  createSchool,
  createCourse,
  getCoursesByTeacher
} from "@/lib/firebase-firestore"
import { toast } from "@/hooks/use-toast"

interface AdminDashboardProps {
  user: any
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [schools, setSchools] = useState([])
  const [departments, setDepartments] = useState([])
  const [teachers, setTeachers] = useState([])
  const [students, setStudents] = useState([])
  const [monitors, setMonitors] = useState([])
  const [delegates, setDelegates] = useState([])
  const [pendingUsers, setPendingUsers] = useState([])
  const [semesters, setSemesters] = useState([
    { id: 1, name: "Fall 2024", startDate: "2024-09-01", endDate: "2024-12-15", status: "Active" },
    { id: 2, name: "Spring 2024", startDate: "2024-01-15", endDate: "2024-05-30", status: "Completed" },
  ])
  
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState({})

  // Form states
  const [newSchool, setNewSchool] = useState({ name: "", code: "", address: "", departments: [] })
  const [newCourse, setNewCourse] = useState({ 
    name: "", 
    code: "", 
    department: "", 
    school: "", 
    teacherId: "",
    schedule: []
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      // Load all user types
      const [teachersResult, studentsResult, monitorsResult, delegatesResult, schoolsResult] = await Promise.all([
        getUsersByRole("teacher"),
        getUsersByRole("student"),
        getUsersByRole("monitor"),
        getUsersByRole("delegate"),
        getSchools()
      ])

      if (teachersResult.success) setTeachers(teachersResult.users)
      if (studentsResult.success) setStudents(studentsResult.users)
      if (monitorsResult.success) setMonitors(monitorsResult.users)
      if (delegatesResult.success) setDelegates(delegatesResult.users)
      if (schoolsResult.success) setSchools(schoolsResult.schools)

      // Get pending users (not approved)
      const allUsers = [
        ...(teachersResult.users || []),
        ...(studentsResult.users || []),
        ...(monitorsResult.users || []),
        ...(delegatesResult.users || [])
      ]
      setPendingUsers(allUsers.filter(user => !user.isApproved))

    } catch (error) {
      toast({
        title: "Error loading data",
        description: "Failed to load dashboard data",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleApproveUser = async (userId: string) => {
    setActionLoading(prev => ({ ...prev, [userId]: true }))
    
    try {
      const result = await approveUser(userId)
      if (result.success) {
        toast({
          title: "User approved",
          description: "User has been approved and can now access the system"
        })
        loadData() // Refresh data
      } else {
        toast({
          title: "Error approving user",
          description: result.error,
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error approving user",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
    } finally {
      setActionLoading(prev => ({ ...prev, [userId]: false }))
    }
  }

  const handleDeactivateUser = async (userId: string) => {
    setActionLoading(prev => ({ ...prev, [userId]: true }))
    
    try {
      const result = await deactivateUser(userId)
      if (result.success) {
        toast({
          title: "User deactivated",
          description: "User has been deactivated"
        })
        loadData() // Refresh data
      } else {
        toast({
          title: "Error deactivating user",
          description: result.error,
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error deactivating user",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
    } finally {
      setActionLoading(prev => ({ ...prev, [userId]: false }))
    }
  }

  const handleCreateSchool = async () => {
    if (!newSchool.name || !newSchool.code) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    try {
      const result = await createSchool({
        name: newSchool.name,
        code: newSchool.code,
        address: newSchool.address,
        departments: []
      })

      if (result.success) {
        toast({
          title: "School created",
          description: "New school has been created successfully"
        })
        setNewSchool({ name: "", code: "", address: "", departments: [] })
        loadData()
      } else {
        toast({
          title: "Error creating school",
          description: result.error,
          variant: "destructive"
        })
      }
    } catch (error) {
      toast({
        title: "Error creating school",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Total Schools</CardTitle>
            <Building className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{schools.length}</div>
            <p className="text-xs text-blue-600">Active institutions</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Total Teachers</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{teachers.length}</div>
            <p className="text-xs text-blue-600">Registered faculty</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Total Students</CardTitle>
            <GraduationCap className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{students.length}</div>
            <p className="text-xs text-blue-600">Enrolled students</p>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-blue-100 bg-gradient-to-br from-blue-50 to-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-900">Pending Approvals</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">{pendingUsers.length}</div>
            <p className="text-xs text-blue-600">Awaiting approval</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Approvals Alert */}
      {pendingUsers.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="text-orange-800">Pending User Approvals</CardTitle>
            <CardDescription className="text-orange-700">
              {pendingUsers.length} users are waiting for approval to access the system
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {pendingUsers.slice(0, 3).map((user) => (
                <div key={user.id} className="flex items-center justify-between p-2 bg-white rounded border">
                  <div>
                    <span className="font-medium">{user.firstName} {user.lastName}</span>
                    <span className="text-sm text-gray-500 ml-2">({user.role})</span>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => handleApproveUser(user.id)}
                      disabled={actionLoading[user.id]}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {actionLoading[user.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle className="h-3 w-3" />}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeactivateUser(user.id)}
                      disabled={actionLoading[user.id]}
                    >
                      <XCircle className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
              {pendingUsers.length > 3 && (
                <p className="text-sm text-orange-600">
                  And {pendingUsers.length - 3} more users pending approval...
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analytics Section */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Attendance Analytics</CardTitle>
          <CardDescription className="text-blue-700">Comprehensive attendance insights and trends</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <AttendanceCharts userRole="admin" />
        </CardContent>
      </Card>

      {/* Management Tabs */}
      <Tabs defaultValue="schools" className="space-y-4">
        <TabsList className="grid w-full grid-cols-7 bg-blue-50 border border-blue-200">
          <TabsTrigger value="schools" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Schools
          </TabsTrigger>
          <TabsTrigger value="teachers" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Teachers
          </TabsTrigger>
          <TabsTrigger value="students" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Students
          </TabsTrigger>
          <TabsTrigger value="monitors" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Monitors
          </TabsTrigger>
          <TabsTrigger value="delegates" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Delegates
          </TabsTrigger>
          <TabsTrigger value="semesters" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Semesters
          </TabsTrigger>
          <TabsTrigger value="usecase" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            <Diagram3 className="h-4 w-4 mr-1" />
            Use Cases
          </TabsTrigger>
        </TabsList>

        {/* Use Case Diagram Tab */}
        <TabsContent value="usecase" className="space-y-4">
          <UseCaseDiagram />
        </TabsContent>

        {/* Schools Tab */}
        <TabsContent value="schools" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">School Management</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Add School
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New School</DialogTitle>
                  <DialogDescription>Create a new school in the system</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="school-name">School Name</Label>
                    <Input 
                      id="school-name" 
                      placeholder="e.g., School of Engineering"
                      value={newSchool.name}
                      onChange={(e) => setNewSchool(prev => ({ ...prev, name: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="school-code">School Code</Label>
                    <Input 
                      id="school-code" 
                      placeholder="e.g., ENG"
                      value={newSchool.code}
                      onChange={(e) => setNewSchool(prev => ({ ...prev, code: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="school-address">Address</Label>
                    <Input 
                      id="school-address" 
                      placeholder="School address"
                      value={newSchool.address}
                      onChange={(e) => setNewSchool(prev => ({ ...prev, address: e.target.value }))}
                    />
                  </div>
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700 text-white w-full"
                    onClick={handleCreateSchool}
                  >
                    Create School
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>School Name</TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schools.map((school) => (
                  <TableRow key={school.id}>
                    <TableCell className="font-medium">{school.name}</TableCell>
                    <TableCell>{school.code}</TableCell>
                    <TableCell>{school.address}</TableCell>
                    <TableCell>
                      <Badge variant={school.isActive ? "default" : "secondary"}>
                        {school.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Teachers Tab */}
        <TabsContent value="teachers" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Teacher Management</h3>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>School</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.map((teacher) => (
                  <TableRow key={teacher.id}>
                    <TableCell className="font-medium">
                      {teacher.firstName} {teacher.lastName}
                    </TableCell>
                    <TableCell>{teacher.email}</TableCell>
                    <TableCell>{teacher.department}</TableCell>
                    <TableCell>{teacher.school}</TableCell>
                    <TableCell>
                      <Badge variant={teacher.isApproved ? "default" : "destructive"}>
                        {teacher.isApproved ? "Approved" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {!teacher.isApproved && (
                          <Button 
                            size="sm" 
                            onClick={() => handleApproveUser(teacher.id)}
                            disabled={actionLoading[teacher.id]}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {actionLoading[teacher.id] ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CheckCircle className="h-3 w-3" />
                            )}
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeactivateUser(teacher.id)}
                          disabled={actionLoading[teacher.id]}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Student Management</h3>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Matricule</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">
                      {student.firstName} {student.lastName}
                    </TableCell>
                    <TableCell>{student.email}</TableCell>
                    <TableCell>{student.matriculeNumber}</TableCell>
                    <TableCell>{student.department}</TableCell>
                    <TableCell>
                      <Badge variant={student.isApproved ? "default" : "destructive"}>
                        {student.isApproved ? "Approved" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {!student.isApproved && (
                          <Button 
                            size="sm" 
                            onClick={() => handleApproveUser(student.id)}
                            disabled={actionLoading[student.id]}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {actionLoading[student.id] ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CheckCircle className="h-3 w-3" />
                            )}
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeactivateUser(student.id)}
                          disabled={actionLoading[student.id]}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Monitors Tab */}
        <TabsContent value="monitors" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Monitor Management</h3>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>School</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {monitors.map((monitor) => (
                  <TableRow key={monitor.id}>
                    <TableCell className="font-medium">
                      {monitor.firstName} {monitor.lastName}
                    </TableCell>
                    <TableCell>{monitor.email}</TableCell>
                    <TableCell>{monitor.department}</TableCell>
                    <TableCell>{monitor.school}</TableCell>
                    <TableCell>
                      <Badge variant={monitor.isApproved ? "default" : "destructive"}>
                        {monitor.isApproved ? "Approved" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {!monitor.isApproved && (
                          <Button 
                            size="sm" 
                            onClick={() => handleApproveUser(monitor.id)}
                            disabled={actionLoading[monitor.id]}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {actionLoading[monitor.id] ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CheckCircle className="h-3 w-3" />
                            )}
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeactivateUser(monitor.id)}
                          disabled={actionLoading[monitor.id]}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Delegates Tab */}
        <TabsContent value="delegates" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Delegate Management</h3>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {delegates.map((delegate) => (
                  <TableRow key={delegate.id}>
                    <TableCell className="font-medium">
                      {delegate.firstName} {delegate.lastName}
                    </TableCell>
                    <TableCell>{delegate.email}</TableCell>
                    <TableCell>{delegate.class}</TableCell>
                    <TableCell>{delegate.department}</TableCell>
                    <TableCell>
                      <Badge variant={delegate.isApproved ? "default" : "destructive"}>
                        {delegate.isApproved ? "Approved" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        {!delegate.isApproved && (
                          <Button 
                            size="sm" 
                            onClick={() => handleApproveUser(delegate.id)}
                            disabled={actionLoading[delegate.id]}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            {actionLoading[delegate.id] ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CheckCircle className="h-3 w-3" />
                            )}
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleDeactivateUser(delegate.id)}
                          disabled={actionLoading[delegate.id]}
                        >
                          <XCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Semesters Tab */}
        <TabsContent value="semesters" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Semester Management</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Semester
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Semester</DialogTitle>
                  <DialogDescription>Set up a new academic semester</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="semester-name">Semester Name</Label>
                    <Input id="semester-name" placeholder="Spring 2025" />
                  </div>
                  <div>
                    <Label htmlFor="start-date">Start Date</Label>
                    <Input id="start-date" type="date" />
                  </div>
                  <div>
                    <Label htmlFor="end-date">End Date</Label>
                    <Input id="end-date" type="date" />
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full">Create Semester</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Semester</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {semesters.map((semester) => (
                  <TableRow key={semester.id}>
                    <TableCell className="font-medium">{semester.name}</TableCell>
                    <TableCell>{semester.startDate}</TableCell>
                    <TableCell>{semester.endDate}</TableCell>
                    <TableCell>
                      <Badge variant={semester.status === "Active" ? "default" : "secondary"}>
                        {semester.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
