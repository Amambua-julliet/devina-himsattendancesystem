"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"

// Sample data for charts
const weeklyAttendanceData = [
  { day: "Mon", students: 85, teachers: 95, total: 90 },
  { day: "Tue", students: 88, teachers: 92, total: 90 },
  { day: "Wed", students: 82, teachers: 98, total: 90 },
  { day: "Thu", students: 90, teachers: 94, total: 92 },
  { day: "Fri", students: 87, teachers: 96, total: 91.5 },
]

const monthlyTrendData = [
  { month: "Jan", rate: 88 },
  { month: "Feb", rate: 92 },
  { month: "Mar", rate: 85 },
  { month: "Apr", rate: 94 },
  { month: "May", rate: 91 },
  { month: "Jun", rate: 89 },
]

const departmentAttendanceData = [
  { department: "Computer Science", students: 340, present: 315, rate: 92.6 },
  { department: "Electrical Eng", students: 280, present: 252, rate: 90.0 },
  { department: "Mechanical Eng", students: 320, present: 288, rate: 90.0 },
  { department: "Civil Eng", students: 290, present: 261, rate: 90.0 },
]

const attendanceDistributionData = [
  { name: "Present", value: 85, color: "#3b82f6" },
  { name: "Absent", value: 10, color: "#ef4444" },
  { name: "Late", value: 5, color: "#f59e0b" },
]

const dailyAttendanceData = [
  { time: "08:00", students: 45 },
  { time: "09:00", students: 120 },
  { time: "10:00", students: 180 },
  { time: "11:00", students: 220 },
  { time: "12:00", students: 190 },
  { time: "13:00", students: 160 },
  { time: "14:00", students: 200 },
  { time: "15:00", students: 170 },
  { time: "16:00", students: 140 },
  { time: "17:00", students: 80 },
]

interface AttendanceChartsProps {
  userRole?: string
}

export default function AttendanceCharts({ userRole = "admin" }: AttendanceChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Weekly Attendance Overview */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Weekly Attendance Overview</CardTitle>
          <CardDescription className="text-blue-700">Student and teacher attendance rates this week</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <ChartContainer
            config={{
              students: {
                label: "Students",
                color: "#3b82f6",
              },
              teachers: {
                label: "Teachers",
                color: "#1d4ed8",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="students" fill="var(--color-students)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="teachers" fill="var(--color-teachers)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Monthly Trend */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Monthly Attendance Trend</CardTitle>
          <CardDescription className="text-blue-700">Overall attendance rate over the past 6 months</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <ChartContainer
            config={{
              rate: {
                label: "Attendance Rate",
                color: "#3b82f6",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="var(--color-rate)"
                  fill="var(--color-rate)"
                  fillOpacity={0.3}
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Department Comparison */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Department Attendance Comparison</CardTitle>
          <CardDescription className="text-blue-700">Attendance rates across different departments</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <ChartContainer
            config={{
              rate: {
                label: "Attendance Rate",
                color: "#3b82f6",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentAttendanceData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" domain={[80, 100]} stroke="#64748b" />
                <YAxis dataKey="department" type="category" width={100} stroke="#64748b" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="rate" fill="var(--color-rate)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Attendance Distribution */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Today's Attendance Distribution</CardTitle>
          <CardDescription className="text-blue-700">Breakdown of student attendance status</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <ChartContainer
            config={{
              present: {
                label: "Present",
                color: "#3b82f6",
              },
              absent: {
                label: "Absent",
                color: "#ef4444",
              },
              late: {
                label: "Late",
                color: "#f59e0b",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={attendanceDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {attendanceDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex justify-center space-x-6 mt-4">
            {attendanceDistributionData.map((item) => (
              <div key={item.name} className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                <span className="text-sm font-medium">
                  {item.name}: {item.value}%
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daily Activity */}
      <Card className="lg:col-span-2 shadow-lg border-blue-100">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 border-b border-blue-200">
          <CardTitle className="text-blue-900">Daily Activity Timeline</CardTitle>
          <CardDescription className="text-blue-700">Student attendance throughout the day</CardDescription>
        </CardHeader>
        <CardContent className="p-6">
          <ChartContainer
            config={{
              students: {
                label: "Active Students",
                color: "#3b82f6",
              },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="students"
                  stroke="var(--color-students)"
                  strokeWidth={3}
                  dot={{ fill: "var(--color-students)", strokeWidth: 2, r: 6 }}
                  activeDot={{ r: 8, stroke: "var(--color-students)", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
