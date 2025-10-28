"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import React from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Clock, Users, BookOpen, School, Building2, GraduationCap, Plus, Edit, Trash2, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts"
import {
  createTimetable,
  updateTimetable,
  deleteTimetable,
  getTimetables,
  getAvailableTeachers,
  getAvailableCourses,
  getSchools,
  getDepartments,
  getLevels,
  sendTimetable
} from "@/app/actions/timetable-actions"
import { seedDatabase } from "@/app/actions/seed-data"
import { Timetable, TimetableEntry, UserProfile, Course } from "@/types/user"

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const TIME_SLOTS = [
  "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
]

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658']

const chartConfig = {
  count: {
    label: "Count",
    color: "hsl(var(--chart-1))",
  },
  hours: {
    label: "Hours",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export default function TimetableManagement() {
  const [timetables, setTimetables] = useState<Timetable[]>([])
  const [teachers, setTeachers] = useState<UserProfile[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [schools, setSchools] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [levels, setLevels] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [schoolsLoading, setSchoolsLoading] = useState(true)
  const [selectedTimetable, setSelectedTimetable] = useState<Timetable | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [activeTab, setActiveTab] = useState("overview")
  const { toast } = useToast()

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    type: "" as "" | "teacher" | "department" | "school" | "level",
    targetId: "",
    entries: [] as Omit<TimetableEntry, "id" | "createdAt" | "updatedAt">[]
  })

  // Filter states for teacher selection
  const [selectedSchool, setSelectedSchool] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState("")
  const [filteredTeachers, setFilteredTeachers] = useState<UserProfile[]>([])

  useEffect(() => {
    loadData()
    loadSchools()
  }, [])

  const loadSchools = async () => {
    setSchoolsLoading(true)
    try {
      const result = await getSchools()
      if (result.success) {
        setSchools(result.schools)
      }
    } catch (error) {
      console.error('Error loading schools:', error)
    } finally {
      setSchoolsLoading(false)
    }
  }

  // Filter teachers based on selected school and department
  useEffect(() => {
    let filtered = teachers

    if (selectedSchool) {
      filtered = filtered.filter(teacher => teacher.schoolId === selectedSchool)
    }

    if (selectedDepartment) {
      filtered = filtered.filter(teacher => teacher.departmentId === selectedDepartment)
    }

    setFilteredTeachers(filtered)
  }, [teachers, selectedSchool, selectedDepartment])

  const loadData = async () => {
    setLoading(true)
    try {
      const [timetablesRes, teachersRes, coursesRes, schoolsRes, departmentsRes, levelsRes] = await Promise.all([
        getTimetables(),
        getAvailableTeachers(),
        getAvailableCourses(),
        getSchools(),
        getDepartments(),
        getLevels()
      ])

      if (timetablesRes.success) setTimetables(timetablesRes.timetables)
      if (teachersRes.success) setTeachers(teachersRes.teachers)
      if (coursesRes.success) setCourses(coursesRes.courses)
      if (schoolsRes.success) setSchools(schoolsRes.schools)
      if (departmentsRes.success) setDepartments(departmentsRes.departments)
      if (levelsRes.success) setLevels(levelsRes.levels)
      
      // Debug logging
      console.log('Data loaded:', {
        timetables: timetablesRes.success ? timetablesRes.timetables.length : 0,
        teachers: teachersRes.success ? teachersRes.teachers.length : 0,
        courses: coursesRes.success ? coursesRes.courses.length : 0,
        schools: schoolsRes.success ? schoolsRes.schools.length : 0,
        departments: departmentsRes.success ? departmentsRes.departments.length : 0,
        levels: levelsRes.success ? levelsRes.levels.length : 0
      })
    } catch (error) {
      console.error('Error loading data:', error)
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTimetable = async () => {
    if (!formData.name || !formData.type || !formData.targetId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      })
      return
    }

    // For teacher timetables, auto-set teacherId in all entries
    let entriesToSubmit = formData.entries
    if (formData.type === "teacher") {
      entriesToSubmit = formData.entries.map(entry => ({
        ...entry,
        teacherId: formData.targetId
      }))
    }

    const validatedFormData = {
      ...formData,
      type: formData.type as "teacher" | "department" | "school" | "level",
      entries: entriesToSubmit
    }
    const result = await createTimetable(validatedFormData)
    if (result.success) {
      toast({
        title: "Success",
        description: "Timetable created successfully"
      })
      setIsCreateDialogOpen(false)
      setFormData({ name: "", type: "", targetId: "", entries: [] })
      setSelectedSchool("")
      setSelectedDepartment("")
      loadData()
    } else {
      toast({
        title: "Error",
        description: result.message,
        variant: "destructive"
      })
    }
  }

  const handleDeleteTimetable = async (id: string) => {
    const result = await deleteTimetable(id)
    if (result.success) {
      toast({
        title: "Success",
        description: "Timetable deleted successfully"
      })
      loadData()
    } else {
      toast({
        title: "Error",
        description: result.message,
        variant: "destructive"
      })
    }
  }

  const addTimeSlot = () => {
    setFormData(prev => ({
      ...prev,
      entries: [...prev.entries, {
        day: "Monday",
        startTime: "08:00",
        endTime: "09:00",
        courseId: "",
        teacherId: formData.type === "teacher" ? formData.targetId : "",
        room: "",
        schoolId: "",
        departmentId: "",
        levelId: "",
        semester: "Fall 2024"
      }]
    }))
  }

  const updateTimeSlot = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      entries: prev.entries.map((entry, i) => 
        i === index ? { ...entry, [field]: value } : entry
      )
    }))
  }

  const removeTimeSlot = (index: number) => {
    setFormData(prev => ({
      ...prev,
      entries: prev.entries.filter((_, i) => i !== index)
    }))
  }

  // Chart data preparation
  const timetablesByType = timetables.reduce((acc, timetable) => {
    acc[timetable.type] = (acc[timetable.type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const typeChartData = Object.entries(timetablesByType).map(([type, count]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    count
  }))

  const dayDistribution = timetables.reduce((acc, timetable) => {
    timetable.entries.forEach(entry => {
      acc[entry.day] = (acc[entry.day] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

  const dayChartData = DAYS.map(day => ({
    day: day.slice(0, 3),
    count: dayDistribution[day] || 0
  }))

  const timeSlotDistribution = timetables.reduce((acc, timetable) => {
    timetable.entries.forEach(entry => {
      const slot = `${entry.startTime}-${entry.endTime}`
      acc[slot] = (acc[slot] || 0) + 1
    })
    return acc
  }, {} as Record<string, number>)

  const timeSlotChartData = Object.entries(timeSlotDistribution)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slot, count]) => ({ slot, count }))

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Timetable Management</h2>
          <p className="text-muted-foreground">
            Create and manage timetables for teachers, departments, schools, and levels
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              const result = await seedDatabase()
              if (result.success) {
                toast({
                  title: "Success",
                  description: "Database seeded successfully"
                })
                loadData()
              } else {
                toast({
                  title: "Error",
                  description: result.message,
                  variant: "destructive"
                })
              }
            }}
          >
            Seed Database
          </Button>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Timetable
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Timetable</DialogTitle>
              <DialogDescription>
                Create a new timetable for teachers, departments, schools, or levels
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Timetable Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter timetable name"
                  />
                </div>
                <div>
                  <Label htmlFor="type">Type</Label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as "" | "teacher" | "department" | "school" | "level", targetId: "" }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select type</option>
                    <option value="teacher">Teacher</option>
                    <option value="department">Department</option>
                    <option value="school">School</option>
                    <option value="level">Level</option>
                  </select>
                </div>
              </div>

              {formData.type === "teacher" && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="school">School</Label>
                      <select
                        value={selectedSchool}
                        onChange={(e) => {
                          setSelectedSchool(e.target.value)
                          setSelectedDepartment("")
                          setFormData(prev => ({ ...prev, targetId: "" }))
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        disabled={schoolsLoading}
                      >
                        <option value="">
                          {schoolsLoading ? "Loading schools..." : "Select school"}
                        </option>
                        {schools.length > 0 ? schools.map(school => (
                          <option key={school.id} value={school.id}>
                            {school.name || `School ${school.id}`}
                          </option>
                        )) : (
                          !schoolsLoading && <option value="" disabled>No schools available</option>
                        )}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="department">Department</Label>
                      <select
                        value={selectedDepartment}
                        onChange={(e) => {
                          setSelectedDepartment(e.target.value)
                          setFormData(prev => ({ ...prev, targetId: "" }))
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        disabled={!selectedSchool}
                      >
                        <option value="">Select department</option>
                        {departments
                          .filter(dept => !selectedSchool || dept.schoolId === selectedSchool)
                          .map(dept => (
                            <option key={dept.id} value={dept.id}>
                              {dept.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="target">Teacher</Label>
                    <select
                      value={formData.targetId}
                      onChange={(e) => setFormData(prev => ({ ...prev, targetId: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      disabled={!selectedSchool || !selectedDepartment}
                    >
                      <option value="">Select teacher</option>
                      {filteredTeachers.length > 0 ? filteredTeachers.map(teacher => (
                        <option key={teacher.uid} value={teacher.uid}>
                          {teacher.displayName}
                        </option>
                      )) : (
                        <option value="" disabled>No teachers available for selected filters</option>
                      )}
                    </select>
                  </div>
                </>
              )}

              {formData.type && formData.type !== "teacher" && (
                <div>
                  <Label htmlFor="target">
                    {formData.type === "department" ? "Department" :
                     formData.type === "school" ? "School" : "Level"}
                  </Label>
                  <select
                    value={formData.targetId}
                    onChange={(e) => setFormData(prev => ({ ...prev, targetId: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">{`Select ${formData.type}`}</option>
                    {formData.type === "department" && (
                      departments.length > 0 ? departments.map(dept => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name}
                        </option>
                      )) : (
                        <option value="" disabled>No departments available</option>
                      )
                    )}
                    {formData.type === "school" && (
                      schools.length > 0 ? schools.map(school => (
                        <option key={school.id} value={school.id}>
                          {school.name || `School ${school.id}`}
                        </option>
                      )) : (
                        <option value="" disabled>No schools available</option>
                      )
                    )}
                    {formData.type === "level" && (
                      levels.length > 0 ? levels.map(level => (
                        <option key={level.id} value={level.id}>
                          {level.name}
                        </option>
                      )) : (
                        <option value="" disabled>No levels available</option>
                      )
                    )}
                  </select>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label>Time Slots</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addTimeSlot}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Time Slot
                  </Button>
                </div>
                
                <div className="space-y-4 max-h-60 overflow-y-auto">
                  {formData.entries.map((entry, index) => (
                    <Card key={index} className="p-4">
                      <div className={`grid gap-4 ${formData.type === "teacher" ? "grid-cols-2 md:grid-cols-3 lg:grid-cols-3" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"}`}>
                        <div>
                          <Label>Day</Label>
                          <select
                            value={entry.day}
                            onChange={(e) => updateTimeSlot(index, "day", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            {DAYS.map(day => (
                              <option key={day} value={day}>{day}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <Label>Start Time</Label>
                          <select
                            value={entry.startTime}
                            onChange={(e) => updateTimeSlot(index, "startTime", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            {TIME_SLOTS.map(time => (
                              <option key={time} value={time}>{time}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <Label>End Time</Label>
                          <select
                            value={entry.endTime}
                            onChange={(e) => updateTimeSlot(index, "endTime", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            {TIME_SLOTS.map(time => (
                              <option key={time} value={time}>{time}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <Label>Room</Label>
                          <Input
                            value={entry.room}
                            onChange={(e) => updateTimeSlot(index, "room", e.target.value)}
                            placeholder="Room number"
                          />
                        </div>
                        <div>
                          <Label>School</Label>
                          <select
                            value={entry.schoolId}
                            onChange={(e) => updateTimeSlot(index, "schoolId", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Select school</option>
                            {schools.length > 0 ? schools.map(school => (
                              <option key={school.id} value={school.id}>
                                {school.name || `School ${school.id}`}
                              </option>
                            )) : (
                              <option value="" disabled>No schools available</option>
                            )}
                          </select>
                        </div>
                        <div>
                          <Label>Department</Label>
                          <select
                            value={entry.departmentId}
                            onChange={(e) => updateTimeSlot(index, "departmentId", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Select department</option>
                            {departments.length > 0 ? departments.map(dept => (
                              <option key={dept.id} value={dept.id}>
                                {dept.name}
                              </option>
                            )) : (
                              <option value="" disabled>No departments available</option>
                            )}
                          </select>
                        </div>
                        <div>
                          <Label>Level</Label>
                          <select
                            value={entry.levelId}
                            onChange={(e) => updateTimeSlot(index, "levelId", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Select level</option>
                            {levels.length > 0 ? levels.map(level => (
                              <option key={level.id} value={level.id}>
                                {level.name}
                              </option>
                            )) : (
                              <option value="" disabled>No levels available</option>
                            )}
                          </select>
                        </div>
                        <div>
                          <Label>Course</Label>
                          <select
                            value={entry.courseId}
                            onChange={(e) => updateTimeSlot(index, "courseId", e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Select course</option>
                            {courses.length > 0 ? courses.map(course => (
                              <option key={course.id} value={course.id}>
                                {course.name}
                              </option>
                            )) : (
                              <option value="" disabled>No courses available</option>
                            )}
                          </select>
                        </div>
                        {formData.type !== "teacher" && (
                          <div>
                            <Label>Teacher</Label>
                            <select
                              value={entry.teacherId}
                              onChange={(e) => updateTimeSlot(index, "teacherId", e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="">Select teacher</option>
                              {teachers.length > 0 ? teachers.map(teacher => (
                                <option key={teacher.uid} value={teacher.uid}>
                                  {teacher.displayName}
                                </option>
                              )) : (
                                <option value="" disabled>No teachers available</option>
                              )}
                            </select>
                          </div>
                        )}
                        <div>
                          <Label>Semester</Label>
                          <Input
                            value={entry.semester}
                            onChange={(e) => updateTimeSlot(index, "semester", e.target.value)}
                            placeholder="e.g., Fall 2024"
                          />
                        </div>
                        <div className="flex items-end">
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => removeTimeSlot(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateTimetable}>
                  Create Timetable
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview & Analytics</TabsTrigger>
          <TabsTrigger value="timetables">Manage Timetables</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Timetables</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{timetables.length}</div>
                <p className="text-xs text-muted-foreground">
                  Active timetables in system
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Time Slots</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {timetables.reduce((acc, t) => acc + t.entries.length, 0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Scheduled time slots
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Teachers Involved</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Set(timetables.flatMap(t => t.entries.map(e => e.teacherId))).size}
                </div>
                <p className="text-xs text-muted-foreground">
                  Unique teachers scheduled
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Courses Scheduled</CardTitle>
                <BookOpen className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {new Set(timetables.flatMap(t => t.entries.map(e => e.courseId))).size}
                </div>
                <p className="text-xs text-muted-foreground">
                  Unique courses in timetables
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Timetables by Type</CardTitle>
                <CardDescription>Distribution of timetable types</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[200px]">
                  <PieChart>
                    <Pie
                      data={typeChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: { name: string; percent?: number }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                      outerRadius={60}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {typeChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Classes by Day</CardTitle>
                <CardDescription>Distribution of classes across weekdays</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[200px]">
                  <BarChart data={dayChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="count" fill="var(--color-count)" />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Popular Time Slots</CardTitle>
                <CardDescription>Most scheduled time periods</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[200px]">
                  <LineChart data={timeSlotChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="slot" angle={-45} textAnchor="end" height={60} />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="count" stroke="var(--color-count)" strokeWidth={2} />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="timetables" className="space-y-4">
          <div className="grid gap-4">
            {timetables.map((timetable) => (
              <Card key={timetable.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {timetable.type === "teacher" && <Users className="h-5 w-5" />}
                        {timetable.type === "department" && <Building2 className="h-5 w-5" />}
                        {timetable.type === "school" && <School className="h-5 w-5" />}
                        {timetable.type === "level" && <GraduationCap className="h-5 w-5" />}
                        {timetable.name}
                      </CardTitle>
                      <CardDescription>
                        <Badge variant="secondary" className="mr-2">
                          {timetable.type.charAt(0).toUpperCase() + timetable.type.slice(1)}
                        </Badge>
                        {timetable.entries.length} time slots
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Dialog open={isViewDialogOpen && selectedTimetable?.id === timetable.id} 
                              onOpenChange={(open) => {
                                setIsViewDialogOpen(open)
                                if (!open) setSelectedTimetable(null)
                              }}>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedTimetable(timetable)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{timetable.name}</DialogTitle>
                            <DialogDescription>
                              Timetable details and schedule
                            </DialogDescription>
                          </DialogHeader>
                          {selectedTimetable && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-7 gap-2">
                                {DAYS.map(day => (
                                  <div key={day} className="text-center font-medium p-2 bg-muted rounded">
                                    {day.slice(0, 3)}
                                  </div>
                                ))}
                              </div>
                              <div className="space-y-2">
                                {selectedTimetable.entries
                                  .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.startTime.localeCompare(b.startTime))
                                  .map((entry, index) => (
                                  <Card key={index} className="p-4">
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                          <Badge>{entry.day}</Badge>
                                          <span className="font-medium">{entry.startTime} - {entry.endTime}</span>
                                          <span>{courses.find(c => c.id === entry.courseId)?.name || "Unknown Course"}</span>
                                          <span className="text-muted-foreground">Room: {entry.room}</span>
                                        </div>
                                        <span className="text-sm text-muted-foreground">
                                          {teachers.find(t => t.uid === entry.teacherId)?.displayName || "Unknown Teacher"}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                                        <span>
                                          <School className="inline h-4 w-4 mr-1" />
                                          {schools.find(s => s.id === entry.schoolId)?.name || "Unknown School"}
                                        </span>
                                        <span>
                                          <Building2 className="inline h-4 w-4 mr-1" />
                                          {departments.find(d => d.id === entry.departmentId)?.name || "Unknown Department"}
                                        </span>
                                        <span>
                                          <GraduationCap className="inline h-4 w-4 mr-1" />
                                          {levels.find(l => l.id === entry.levelId)?.name || "Unknown Level"}
                                        </span>
                                      </div>
                                    </div>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                      {timetable.type === "teacher" && !timetable.sentAt && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={async () => {
                            const result = await sendTimetable(timetable.id)
                            if (result.success) {
                              toast({
                                title: "Success",
                                description: "Timetable sent to teacher successfully"
                              })
                              loadData()
                            } else {
                              toast({
                                title: "Error",
                                description: result.message,
                                variant: "destructive"
                              })
                            }
                          }}
                        >
                          Send to Teacher
                        </Button>
                      )}
                      {timetable.type === "teacher" && timetable.sentAt && (
                        <Badge variant="secondary">Sent</Badge>
                      )}
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteTimetable(timetable.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    Created: {new Date(timetable.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}