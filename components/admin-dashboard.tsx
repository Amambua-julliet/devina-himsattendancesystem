"use client"

import { useState } from "react"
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
import { Building, Users, GraduationCap, Plus, Edit, Trash2, Calendar, BarChart3Icon as Diagram3 } from "lucide-react"
import AttendanceCharts from "@/components/attendance-charts"
import UseCaseDiagram from "@/components/use-case-diagram"

interface AdminDashboardProps {
  user: any
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [schools, setSchools] = useState([
    { id: 1, name: "School of Engineering", departments: 5, students: 1250, teachers: 45 },
    { id: 2, name: "School of Medicine", departments: 8, students: 890, teachers: 67 },
    { id: 3, name: "School of Business", departments: 4, students: 980, teachers: 32 },
  ])

  const [departments, setDepartments] = useState([
    { id: 1, name: "Computer Science", school: "School of Engineering", teachers: 12, students: 340 },
    { id: 2, name: "Electrical Engineering", school: "School of Engineering", teachers: 15, students: 280 },
    { id: 3, name: "Mechanical Engineering", school: "School of Engineering", teachers: 18, students: 320 },
  ])

  const [teachers, setTeachers] = useState([
    { id: 1, name: "Prof. Michael Chen", email: "mchen@university.edu", department: "Computer Science", courses: 3 },
    { id: 2, name: "Dr. Sarah Wilson", email: "swilson@university.edu", department: "Computer Science", courses: 2 },
    {
      id: 3,
      name: "Prof. David Brown",
      email: "dbrown@university.edu",
      department: "Electrical Engineering",
      courses: 4,
    },
  ])

  const [students, setStudents] = useState([
    { id: 1, name: "John Smith", matricule: "ENG2024001", department: "Computer Science", semester: "Fall 2024" },
    { id: 2, name: "Alice Johnson", matricule: "ENG2024002", department: "Computer Science", semester: "Fall 2024" },
    { id: 3, name: "Bob Wilson", matricule: "ENG2024003", department: "Electrical Engineering", semester: "Fall 2024" },
  ])

  const [semesters, setSemesters] = useState([
    { id: 1, name: "Fall 2024", startDate: "2024-09-01", endDate: "2024-12-15", status: "Active" },
    { id: 2, name: "Spring 2024", startDate: "2024-01-15", endDate: "2024-05-30", status: "Completed" },
  ])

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
            <CardTitle className="text-sm font-medium text-blue-900">Active Semester</CardTitle>
            <Calendar className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">Fall 2024</div>
            <p className="text-xs text-blue-600">Current academic term</p>
          </CardContent>
        </Card>
      </div>

      {/* Add Analytics Section before Management Tabs */}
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
        <TabsList className="grid w-full grid-cols-6 bg-blue-50 border border-blue-200">
          <TabsTrigger value="schools" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Schools
          </TabsTrigger>
          <TabsTrigger value="departments" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Departments
          </TabsTrigger>
          <TabsTrigger value="teachers" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Teachers
          </TabsTrigger>
          <TabsTrigger value="students" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            Students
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
                    <Input id="school-name" placeholder="e.g., School of Engineering" />
                  </div>
                  <div>
                    <Label htmlFor="school-description">Description</Label>
                    <Input id="school-description" placeholder="Brief description" />
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full">Create School</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>School Name</TableHead>
                  <TableHead>Departments</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Teachers</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schools.map((school) => (
                  <TableRow key={school.id}>
                    <TableCell className="font-medium">{school.name}</TableCell>
                    <TableCell>{school.departments}</TableCell>
                    <TableCell>{school.students}</TableCell>
                    <TableCell>{school.teachers}</TableCell>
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
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Teacher
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Register New Teacher</DialogTitle>
                  <DialogDescription>Add a new teacher to the system</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="teacher-name">Full Name</Label>
                    <Input id="teacher-name" placeholder="Prof. John Doe" />
                  </div>
                  <div>
                    <Label htmlFor="teacher-email">Email</Label>
                    <Input id="teacher-email" type="email" placeholder="john.doe@university.edu" />
                  </div>
                  <div>
                    <Label htmlFor="teacher-department">Department</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.name}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full">Register Teacher</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Courses</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teachers.map((teacher) => (
                  <TableRow key={teacher.id}>
                    <TableCell className="font-medium">{teacher.name}</TableCell>
                    <TableCell>{teacher.email}</TableCell>
                    <TableCell>{teacher.department}</TableCell>
                    <TableCell>{teacher.courses}</TableCell>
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

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Student Management</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Student
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Register New Student</DialogTitle>
                  <DialogDescription>Add a new student to the system</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="student-name">Full Name</Label>
                    <Input id="student-name" placeholder="John Smith" />
                  </div>
                  <div>
                    <Label htmlFor="student-matricule">Matricule Number</Label>
                    <Input id="student-matricule" placeholder="ENG2024001" />
                  </div>
                  <div>
                    <Label htmlFor="student-email">Email</Label>
                    <Input id="student-email" type="email" placeholder="john.smith@student.university.edu" />
                  </div>
                  <div>
                    <Label htmlFor="student-department">Department</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((dept) => (
                          <SelectItem key={dept.id} value={dept.name}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="student-semester">Semester</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                      <SelectContent>
                        {semesters.map((semester) => (
                          <SelectItem key={semester.id} value={semester.name}>
                            {semester.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full">Register Student</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Matricule</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Semester</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell>{student.matricule}</TableCell>
                    <TableCell>{student.department}</TableCell>
                    <TableCell>{student.semester}</TableCell>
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

        {/* Departments Tab */}
        <TabsContent value="departments" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Department Management</h3>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Department
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Department</DialogTitle>
                  <DialogDescription>Add a new department to a school</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="dept-name">Department Name</Label>
                    <Input id="dept-name" placeholder="Computer Science" />
                  </div>
                  <div>
                    <Label htmlFor="dept-school">School</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select school" />
                      </SelectTrigger>
                      <SelectContent>
                        {schools.map((school) => (
                          <SelectItem key={school.id} value={school.name}>
                            {school.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white w-full">Create Department</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="shadow-lg border-blue-100">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Department</TableHead>
                  <TableHead>School</TableHead>
                  <TableHead>Teachers</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell className="font-medium">{dept.name}</TableCell>
                    <TableCell>{dept.school}</TableCell>
                    <TableCell>{dept.teachers}</TableCell>
                    <TableCell>{dept.students}</TableCell>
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
                      <Badge variant={semester.status === "Active" ? "default" : "secondary"}>{semester.status}</Badge>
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
