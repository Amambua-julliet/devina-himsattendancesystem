"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Bar,
  BarChart,
  Area,
  AreaChart,
  Pie,
  PieChart,
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
} from "recharts"

interface AttendanceChartsProps {
  userRole: string
}

export default function AttendanceCharts({ userRole }: AttendanceChartsProps) {
  // Sample data for different chart types
  const weeklyAttendanceData = [
    { day: "Mon", students: 85, teachers: 95 },
    { day: "Tue", students: 92, teachers: 98 },
    { day: "Wed", students: 78, teachers: 89 },
    { day: "Thu", students: 88, teachers: 94 },
    { day: "Fri", students: 82, teachers: 91 },
  ]

  const monthlyTrendData = [
    { month: "Aug", attendance: 88 },
    { month: "Sep", attendance: 92 },
    { month: "Oct", attendance: 85 },
    { month: "Nov", attendance: 90 },
    { month: "Dec", attendance: 87 },
    { month: "Jan", attendance: 93 },
  ]

  const departmentData = [
    { department: "Computer Science", rate: 94 },
    { department: "Electrical Eng", rate: 89 },
    { department: "Mechanical Eng", rate: 91 },
    { department: "Civil Eng", rate: 87 },
  ]

  const attendanceDistribution = [
    { name: "Present", value: 85, color: "#22c55e" },
    { name: "Absent", value: 12, color: "#ef4444" },
    { name: "Late", value: 3, color: "#f59e0b" },
  ]

  const dailyActivityData = [
    { time: "8:00", activity: 15 },
    { time: "9:00", activity: 45 },
    { time: "10:00", activity: 78 },
    { time: "11:00", activity: 92 },
    { time: "12:00", activity: 65 },
    { time: "13:00", activity: 38 },
    { time: "14:00", activity: 82 },
    { time: "15:00", activity: 88 },
    { time: "16:00", activity: 72 },
    { time: "17:00", activity: 45 },
  ]

  const chartConfig = {
    students: {
      label: "Students",
      color: "#3b82f6",
    },
    teachers: {
      label: "Teachers",
      color: "#10b981",
    },
    attendance: {
      label: "Attendance Rate",
      color: "#6366f1",
    },
    activity: {
      label: "Activity Level",
      color: "#8b5cf6",
    },
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Weekly Attendance Bar Chart */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader>
          <CardTitle className="text-blue-900">Weekly Attendance Rates</CardTitle>
          <CardDescription className="text-blue-700">Student vs Teacher attendance by day</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="students" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="teachers" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Monthly Trend Area Chart */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader>
          <CardTitle className="text-blue-900">6-Month Attendance Trend</CardTitle>
          <CardDescription className="text-blue-700">Overall attendance rate over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="attendance"
                  stroke="#6366f1"
                  fill="url(#attendanceGradient)"
                  strokeWidth={2}
                />
                <defs>
                  <linearGradient id="attendanceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Department Comparison Horizontal Bar Chart */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader>
          <CardTitle className="text-blue-900">Department Comparison</CardTitle>
          <CardDescription className="text-blue-700">Attendance rates by department</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" stroke="#64748b" />
                <YAxis dataKey="department" type="category" stroke="#64748b" width={100} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="rate" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Attendance Distribution Pie Chart */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader>
          <CardTitle className="text-blue-900">Attendance Distribution</CardTitle>
          <CardDescription className="text-blue-700">Present, absent, and late breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={attendanceDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {attendanceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent />} />
              </PieChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="flex justify-center space-x-4 mt-4">
            {attendanceDistribution.map((entry, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-sm text-gray-600">
                  {entry.name}: {entry.value}%
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Daily Activity Timeline - spans full width */}
      <Card className="shadow-lg border-blue-100 lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-blue-900">Daily Activity Timeline</CardTitle>
          <CardDescription className="text-blue-700">Student activity levels throughout the day</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyActivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="activity"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: "#8b5cf6", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
