"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart"

const chartData = [
  { subject: "Algebra", score: 82, fill: "var(--color-algebra)" },
  { subject: "Geometry", score: 45, fill: "var(--color-geometry)" },
  { subject: "Fractions", score: 60, fill: "var(--color-fractions)" },
  { subject: "Calculus", score: 73, fill: "var(--color-calculus)" },
  { subject: "Trigonometry", score: 91, fill: "var(--color-trigonometry)" },
]

const chartConfig = {
  score: {
    label: "Score",
  },
  algebra: {
    label: "Algebra",
    color: "hsl(var(--chart-1))",
  },
  geometry: {
    label: "Geometry",
    color: "hsl(var(--chart-2))",
  },
  fractions: {
    label: "Fractions",
    color: "hsl(var(--chart-3))",
  },
  calculus: {
    label: "Calculus",
    color: "hsl(var(--chart-4))",
  },
  trigonometry: {
    label: "Trigonometry",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig

export default function ProgressChart() {
  return (
      <ChartContainer config={chartConfig} className="min-h-[300px] w-full">
        <BarChart 
          accessibilityLayer 
          data={chartData}
          margin={{
            top: 20,
            right: 20,
            bottom: 20,
            left: 20,
          }}
        >
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="subject"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => value.slice(0, 3)}
          />
          <YAxis
            domain={[0, 100]}
          />
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent indicator="dot" />}
          />
          <Bar dataKey="score" radius={8} />
        </BarChart>
      </ChartContainer>
  )
}
