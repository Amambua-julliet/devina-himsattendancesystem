// components/class-delegate-dashboard.tsx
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
import { getDelegateClass, getStudentsInDelegateClass, getDelegateClassAttendanceOnDate } from "@/lib/firebase-delegate"
import type { UserProfile, Class, AttendanceRecord } from "@/types/user"
import { toast } from "@/components/ui/use-toast"
import { updateAttendanceStatus } from "@/lib/firebase-teacher" // Re-using teacher function for update

interface ClassDelegateDashboardProps {
  user: UserProfile
}

export default function ClassDelegateDashboard({ user }: ClassDelegateDashboardProps) {
  const [delegateClass, setDelegateClass] = useState<Class | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [studentsInClass, setStudentsInClass] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user.class) {
      fetchDelegateClass(user.class)
    } else {
      setLoading(false)
      toast({
        title: "Error",
        description: "Your delegate class is not assigned.",
        variant: "destructive",
      })
    }
  }, [user.class])

  useEffect(() => {
    if (delegateClass && selectedDate) {
      fetchAttendanceAndStudents(delegateClass.id, selectedDate)
    } else {
      setAttendanceRecords([])
      setStudentsInClass([])
    }
  }, [delegateClass, selectedDate])

  const fetchDelegateClass = async (classId: string) => {
    setLoading(true)
    const result = await getDelegateClass(classId)
    if (result.success && result.data) {
      setDelegateClass(result.data)
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to load delegate class.",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const fetchAttendanceAndStudents = async (classId: string, date: Date) => {
    setLoading(true)
    const attendanceResult = await getDelegateClassAttendanceOnDate(classId, date)
    const studentsResult = await getStudentsInDelegateClass(classId)

    if (attendanceResult.success && attendanceResult.data && studentsResult.success && studentsResult.data) {
      setAttendanceRecords(attendanceResult.data)
      setStudentsInClass(studentsResult.data)
    } else {
      toast({
        title: "Error",
        description: attendanceResult.error || studentsResult.error || "Failed to load attendance or students.",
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

  const handleStatusChange = async (studentUid: string, newStatus: "present" | "absent" | "late" | "excused") => {
    if (!delegateClass || !selectedDate) return

    const existingRecord = attendanceRecords.find((rec) => rec.studentId === studentUid)

    if (existingRecord) {
      // Update existing record
      const result = await updateAttendanceStatus(existingRecord.id, newStatus)
      if (result.success) {
        toast({ title: "Success", description: "Attendance updated." })
        fetchAttendanceAndStudents(delegateClass.id, selectedDate)
      } else {
        toast({ title: "Error", description: result.error || "Failed to update attendance.", variant: "destructive" })
      }
    } else {
      // This scenario should ideally be handled by a teacher or monitor,
      // as delegates might not have permissions to create new records.
      // For simplicity, we'll just show an error or prevent this action.
      toast({
        title: "Action Not Allowed",
        description: "Cannot create new attendance records. Please contact your teacher or monitor.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Class Delegate Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Loading data...</p>
        </CardContent>
      </Card>
    )
  }

  if (!delegateClass) {
    return (
      <div className="p-4">
        <h2 className="text-3xl font-bold mb-6">Class Delegate Dashboard</h2>
        <Card>
          <CardContent className="p-6">
            <p className="text-lg text-red-500">
              No class assigned to this delegate account. Please contact your administrator.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4">
      <h2 className="text-3xl font-bold mb-6">Class Delegate Dashboard</h2>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Attendance for {delegateClass.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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

          <div className="mt-6">
            <h3 className="text-xl font-semibold mb-4">
              Students in {delegateClass.name} on {format(selectedDate!, "PPP")}
            </h3>
            {studentsInClass.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student Name</TableHead>
                    <TableHead>Matricule Number</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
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
                        <Select
                          value={getAttendanceStatus(student.uid)}
                          onValueChange={(value: "present" | "absent" | "late" | "excused") =>
                            handleStatusChange(student.uid, value)
                          }
                        >
                          <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Select Status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="present">Present</SelectItem>
                            <SelectItem value="absent">Absent</SelectItem>
                            <SelectItem value="late">Late</SelectItem>
                            <SelectItem value="excused">Excused</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        {/* Actions can be added here if delegate has more permissions */}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p>No students found for this class.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
