"use client"

import { CardDescription } from "@/components/ui/card"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from "recharts"

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
]

const chartConfig = {
  desktop: {
    label: "Present",
    color: "hsl(var(--chart-1))",
  },
  mobile: {
    label: "Absent",
    color: "hsl(var(--chart-2))",
  },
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
} satisfies ChartConfig

export default function AttendanceCharts() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Monthly Attendance Overview Bar Chart */}
      <Card className="shadow-lg border-blue-100">
        <CardHeader>
          <CardTitle className="text-blue-900">Attendance Overview</CardTitle>
          <CardDescription className="text-blue-700">Monthly attendance data for desktop and mobile.</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart accessibilityLayer data={chartData}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => value.slice(0, 3)}
                />
                <YAxis />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dashed" />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
                <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Weekly Attendance Bar Chart */}
      {/* Removed for simplicity, can be added back if needed */}

      {/* Monthly Trend Area Chart */}
      {/* Removed for simplicity, can be added back if needed */}

      {/* Department Comparison Horizontal Bar Chart */}
      {/* Removed for simplicity, can be added back if needed */}

      {/* Attendance Distribution Pie Chart */}
      {/* Removed for simplicity, can be added back if needed */}

      {/* Daily Activity Timeline - spans full width */}
      {/* Removed for simplicity, can be added back if needed */}
    </div>
  )
}
