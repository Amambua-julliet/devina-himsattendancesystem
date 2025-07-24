"use client"

import * as React from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  Bar,
  BarChart,
  Area,
  AreaChart,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts"

// Flexible ChartConfig type
export type ChartConfig = Record<
  string,
  {
    label: string
    color?: string
  }
>

// Optional default config
export const chartConfig: ChartConfig = {
  desktop: {
    label: "Desktop",
    color: "hsl(var(--chart-1))",
  },
  mobile: {
    label: "Mobile",
    color: "hsl(var(--chart-2))",
  },
}

// Optional wrappers (for styling or extensions)
export function ChartContainer({
  config,
  className,
  children,
}: {
  config: ChartConfig
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className} style={{ minHeight: 200, width: "100%" }}>
      {children}
    </div>
  )
}

export function ChartLegendContent() {
  return null
}

export function ChartTooltipContent() {
  return null
}

// ✅ Main reusable Chart component
export function Chart({
  data,
  chartConfig,
  chartType = "bar",
  height = 300,
  showLegend = true,
  showTooltip = true,
}: {
  data: any[]
  chartConfig: ChartConfig
  chartType?: "bar" | "line" | "area" | "pie"
  height?: number
  showLegend?: boolean
  showTooltip?: boolean
}) {
  const keys = Object.keys(chartConfig)

  // Handle Pie chart separately
  if (chartType === "pie") {
    const nameKey = Object.keys(data[0]).find((k) => k !== "count") || "name"

    return (
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey={nameKey}
            cx="50%"
            cy="50%"
            outerRadius={100}
            label
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.fill || chartConfig[entry[nameKey]]?.color || "#8884d8"}
              />
            ))}
          </Pie>
          {showTooltip && <Tooltip />}
          {showLegend && <Legend />}
        </PieChart>
      </ResponsiveContainer>
    )
  }

  // Other chart types: bar, line, area
  const commonProps = {
    data,
    children: (
      <>
        <CartesianGrid vertical={false} />
        <XAxis dataKey={Object.keys(data[0])[0]} />
        <YAxis />
        {showTooltip && <Tooltip content={<ChartTooltipContent />} />}
        {showLegend && <Legend content={<ChartLegendContent />} />}
        {keys.map((key) => {
          const color = chartConfig[key]?.color || "#8884d8"
          if (chartType === "bar") {
            return <Bar key={key} dataKey={key} fill={color} />
          }
          if (chartType === "line") {
            return <Line key={key} dataKey={key} stroke={color} />
          }
          if (chartType === "area") {
            return <Area key={key} dataKey={key} stroke={color} fill={color} />
          }
          return null
        })}
      </>
    ),
  }

  const ChartComponent =
    chartType === "bar" ? BarChart : chartType === "line" ? LineChart : AreaChart

  return (
    <ResponsiveContainer width="100%" height={height}>
      <ChartComponent {...commonProps}>{commonProps.children}</ChartComponent>
    </ResponsiveContainer>
  )
}
