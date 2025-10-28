"use client"

import { useState, useEffect } from "react"
import { getAllTeachersForAdmin, getTeacherDetailsForAdmin } from "@/app/actions/teacher-actions"
import type { UserProfile } from "@/types/user"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Users,
  Search,
  Filter,
  Eye,
  BookOpen,
  GraduationCap,
  Building,
  TrendingUp,
  UserCheck,
  BarChart3,
  Calendar,
  Award,
  Target
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type TeacherWithDetails = UserProfile & {
  schoolName?: string;
  departmentName?: string;
  coursesCount: number;
  totalStudents: number;
  attendanceStats?: {
    totalRecorded: number;
    averageAttendanceRate: number;
  };
}

type TeacherDetails = UserProfile & {
  schoolName?: string;
  departmentName?: string;
  courses: any[];
  attendanceStats: {
    totalRecorded: number;
    todayRecorded: number;
    averageAttendanceRate: number;
    courseStats: Array<{
      courseId: string;
      courseName: string;
      totalRecords: number;
      presentCount: number;
      attendanceRate: number;
    }>;
  };
}

export default function TeacherRecords() {
  const [teachers, setTeachers] = useState<TeacherWithDetails[]>([])
  const [filteredTeachers, setFilteredTeachers] = useState<TeacherWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSchool, setSelectedSchool] = useState<string>("all")
  const [selectedDepartment, setSelectedDepartment] = useState<string>("all")
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherDetails | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchTeachers()
  }, [])

  useEffect(() => {
    filterTeachers()
  }, [teachers, searchTerm, selectedSchool, selectedDepartment])

  const fetchTeachers = async () => {
    setLoading(true)
    try {
      const teacherList = await getAllTeachersForAdmin()
      setTeachers(teacherList)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch teachers: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filterTeachers = () => {
    let filtered = teachers

    // Filter by search term (name or email)
    if (searchTerm) {
      filtered = filtered.filter(teacher =>
        teacher.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        teacher.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filter by school
    if (selectedSchool !== "all") {
      filtered = filtered.filter(teacher => teacher.schoolName === selectedSchool)
    }

    // Filter by department
    if (selectedDepartment !== "all") {
      filtered = filtered.filter(teacher => teacher.departmentName === selectedDepartment)
    }

    setFilteredTeachers(filtered)
  }

  const handleViewDetails = async (teacherId: string) => {
    setDetailsLoading(true)
    try {
      const details = await getTeacherDetailsForAdmin(teacherId)
      setSelectedTeacher(details)
    } catch (error: any) {
      toast({
        title: "Error",
        description: `Failed to fetch teacher details: ${error.message}`,
        variant: "destructive",
      })
    } finally {
      setDetailsLoading(false)
    }
  }

  // Get unique schools and departments for filters
  const uniqueSchools = Array.from(new Set(teachers.map(t => t.schoolName).filter(Boolean)))
  const uniqueDepartments = Array.from(new Set(teachers.map(t => t.departmentName).filter(Boolean)))

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Teacher Records</h2>
          <p className="text-gray-600">Please wait while we fetch the data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Teacher Records</h2>
          <p className="text-gray-600">View and manage teacher attendance records</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-2">
            <Users className="h-4 w-4" />
            {filteredTeachers.length} Teachers
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Search by Name or Email</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search teachers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Filter by School</Label>
              <Select value={selectedSchool} onValueChange={setSelectedSchool}>
                <SelectTrigger>
                  <SelectValue placeholder="Select school" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Schools</SelectItem>
                  {uniqueSchools.map((school) => (
                    <SelectItem key={school} value={school!}>
                      {school}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Filter by Department</Label>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {uniqueDepartments.map((dept) => (
                    <SelectItem key={dept} value={dept!}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Teachers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Teacher Records</CardTitle>
          <CardDescription>
            Showing {filteredTeachers.length} of {teachers.length} teachers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Teacher</TableHead>
                  <TableHead>School</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Courses</TableHead>
                  <TableHead>Students</TableHead>
                  <TableHead>Attendance Rate</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTeachers.map((teacher) => (
                  <TableRow key={teacher.uid} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={teacher.photoURL || ""} />
                          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                            {teacher.displayName?.charAt(0)?.toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{teacher.displayName}</div>
                          <div className="text-sm text-gray-500">{teacher.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Building className="h-4 w-4 text-gray-400" />
                        {teacher.schoolName || "Unknown"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-gray-400" />
                        {teacher.departmentName || "Unknown"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="gap-1">
                        <BookOpen className="h-3 w-3" />
                        {teacher.coursesCount}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="gap-1">
                        <Users className="h-3 w-3" />
                        {teacher.totalStudents}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          (teacher.attendanceStats?.averageAttendanceRate || 0) >= 80 
                            ? "default" 
                            : (teacher.attendanceStats?.averageAttendanceRate || 0) >= 70 
                            ? "secondary" 
                            : "destructive"
                        }
                      >
                        {teacher.attendanceStats?.averageAttendanceRate || 0}%
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-2"
                            onClick={() => handleViewDetails(teacher.uid)}
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <UserCheck className="h-5 w-5" />
                              Teacher Details
                            </DialogTitle>
                            <DialogDescription>
                              Detailed attendance records and statistics
                            </DialogDescription>
                          </DialogHeader>
                          
                          {detailsLoading ? (
                            <div className="flex items-center justify-center p-8">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            </div>
                          ) : selectedTeacher ? (
                            <div className="space-y-6">
                              {/* Teacher Info */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Card>
                                  <CardHeader>
                                    <CardTitle className="text-lg">Teacher Information</CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-3">
                                    <div className="flex items-center gap-3">
                                      <Avatar className="h-12 w-12">
                                        <AvatarImage src={selectedTeacher.photoURL || ""} />
                                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                                          {selectedTeacher.displayName?.charAt(0)?.toUpperCase()}
                                        </AvatarFallback>
                                      </Avatar>
                                      <div>
                                        <div className="font-medium">{selectedTeacher.displayName}</div>
                                        <div className="text-sm text-gray-500">{selectedTeacher.email}</div>
                                      </div>
                                    </div>
                                    <div className="space-y-2">
                                      <div className="flex items-center gap-2">
                                        <Building className="h-4 w-4 text-gray-400" />
                                        <span className="text-sm">{selectedTeacher.schoolName}</span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <GraduationCap className="h-4 w-4 text-gray-400" />
                                        <span className="text-sm">{selectedTeacher.departmentName}</span>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>

                                <Card>
                                  <CardHeader>
                                    <CardTitle className="text-lg">Attendance Statistics</CardTitle>
                                  </CardHeader>
                                  <CardContent>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-blue-600">
                                          {selectedTeacher.attendanceStats.totalRecorded}
                                        </div>
                                        <div className="text-sm text-gray-500">Total Records</div>
                                      </div>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-green-600">
                                          {selectedTeacher.attendanceStats.averageAttendanceRate}%
                                        </div>
                                        <div className="text-sm text-gray-500">Avg Rate</div>
                                      </div>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-purple-600">
                                          {selectedTeacher.attendanceStats.todayRecorded}
                                        </div>
                                        <div className="text-sm text-gray-500">Today</div>
                                      </div>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-orange-600">
                                          {selectedTeacher.courses.length}
                                        </div>
                                        <div className="text-sm text-gray-500">Courses</div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </div>

                              {/* Course Statistics */}
                              <Card>
                                <CardHeader>
                                  <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5" />
                                    Course Performance
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="space-y-3">
                                    {selectedTeacher.attendanceStats.courseStats.map((course) => (
                                      <div key={course.courseId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div>
                                          <div className="font-medium">{course.courseName}</div>
                                          <div className="text-sm text-gray-500">
                                            {course.totalRecords} records • {course.presentCount} present
                                          </div>
                                        </div>
                                        <Badge 
                                          variant={
                                            course.attendanceRate >= 80 
                                              ? "default" 
                                              : course.attendanceRate >= 70 
                                              ? "secondary" 
                                              : "destructive"
                                          }
                                        >
                                          {course.attendanceRate}%
                                        </Badge>
                                      </div>
                                    ))}
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          ) : null}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredTeachers.length === 0 && (
            <div className="text-center py-12">
              <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Teachers Found</h3>
              <p className="text-gray-600">
                {searchTerm || selectedSchool !== "all" || selectedDepartment !== "all"
                  ? "Try adjusting your filters to see more results."
                  : "No teachers have been added to the system yet."}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}