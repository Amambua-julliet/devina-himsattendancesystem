// components/attendance-monitor-dashboard.tsx
"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import {
  getAllClassesForMonitor,
  getAttendanceForClassOnDate,
  getStudentProfile,
  getDelegateClass,
} from "@/lib/firebase-monitor"
import type { UserProfile, Class, AttendanceRecord } from "@/types/user"
import { toast } from "@/components/ui/use-toast"
import { Badge } from "@/components/ui/badge"

interface AttendanceMonitorDashboardProps {
  user: UserProfile
}

export default function AttendanceMonitorDashboard({ user }: AttendanceMonitorDashboardProps) {
  const [classes, setClasses] = useState<Class[]>([])
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [studentsInClass, setStudentsInClass] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchClasses()
  }, [])

  useEffect(() => {
    if (selectedClassId && selectedDate) {
      fetchAttendanceAndStudents(selectedClassId, selectedDate)
    } else {
      setAttendanceRecords([])
      setStudentsInClass([])
    }
  }, [selectedClassId, selectedDate])

  const fetchClasses = async () => {
    setLoading(true)
    const result = await getAllClassesForMonitor()
    if (result.success && result.data) {
      setClasses(result.data)
      if (result.data.length > 0) {
        setSelectedClassId(result.data[0].id) // Auto-select first class
      }
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to load classes.",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const fetchAttendanceAndStudents = async (classId: string, date: Date) => {
    setLoading(true)
    const attendanceResult = await getAttendanceForClassOnDate(classId, date)
    const classResult = await getDelegateClass(classId) // Re-using delegate function to get class details

    if (attendanceResult.success && attendanceResult.data && classResult.success && classResult.data) {
      setAttendanceRecords(attendanceResult.data)

      const studentUids = classResult.data.students || []
      const studentProfiles: UserProfile[] = []
      for (const uid of studentUids) {
        const studentProfileResult = await getStudentProfile(uid)
        if (studentProfileResult.success && studentProfileResult.data) {
          studentProfiles.push(studentProfileResult.data)
        }
      }
      setStudentsInClass(studentProfiles)
    } else {
      toast({
        title: "Error",
        description: attendanceResult.error || classResult.error || "Failed to load attendance or class details.",
        variant: "destructive",
      })
      setAttendanceRecords([])
      setStudentsInClass([])
    }
    setLoading(false)
  }

  const getAttendanceStatus = (studentUid: string): string => {
    const record = attendanceRecords.find((rec) => rec.studentId === studentUid)
    return record ? record.status : "N/A"
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Attendance Monitor Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading data...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-3xl font-bold mb-6">Attendance Monitor Dashboard</h2>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>View Attendance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="class-select" className="block text-sm font-medium text-gray-700">
                Select Class
              </label>
              <Select value={selectedClassId || ""} onValueChange={setSelectedClassId}>
                <SelectTrigger id="class-select">
                  <SelectValue placeholder="Select a class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="date-select" className="block text-sm font-medium text-gray-700">
                Select Date
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={`w-full justify-start text-left font-normal ${!selectedDate && "text-muted-foreground"}`}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {selectedClassId && selectedDate && (
            <div className="mt-6">
              <h3 className="text-xl font-semibold mb-4">
                Attendance for {classes.find((c) => c.id === selectedClassId)?.name} on {format(selectedDate, "PPP")}
              </h3>
              {studentsInClass.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student Name</TableHead>
                      <TableHead>Matricule Number</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentsInClass.map((student) => (
                      <TableRow key={student.uid}>
                        <TableCell>
                          {student.firstName} {student.lastName}
                        </TableCell>
                        <TableCell>{student.matriculeNumber || "N/A"}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`capitalize ${
                              getAttendanceStatus(student.uid) === "present"
                                ? "bg-green-100 text-green-800"
                                : getAttendanceStatus(student.uid) === "absent"
                                  ? "bg-red-100 text-red-800"
                                  : getAttendanceStatus(student.uid) === "late"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {getAttendanceStatus(student.uid)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p>No students found for this class or no attendance records for this date.</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
