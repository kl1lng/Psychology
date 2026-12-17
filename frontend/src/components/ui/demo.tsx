"use client";

import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/area-chart";
import React from "react";

export interface ClassRiskDataPoint {
  name: string;
  norm: number;
  medium: number;
  high: number;
  critical: number;
}

interface BarPatternChartProps {
  data?: ClassRiskDataPoint[];
  title?: string;
  description?: string;
  lang?: 'ru' | 'kk';
}

export default function BarPatternChart({
  data,
  title,
  description,
  lang = 'ru',
}: BarPatternChartProps) {
  const chartData = data ?? [];

  const resolvedTitle =
    title ||
    (lang === 'kk'
      ? 'Сыныптардың салыстырмалы психологиялық бейіні'
      : 'Сравнительный психологический профиль классов');

  const resolvedDescription =
    description ||
    (lang === 'kk'
      ? 'Параллельдер бойынша дезадаптация қаупінің бөлінуі'
      : 'Распределение рисков дезадаптации по параллелям');

  const chartConfig = useMemo(() => ({
    norm: {
      label: lang === 'kk' ? 'Қалыпты' : 'Норма',
      color: '#10b981',
    },
    medium: {
      label: lang === 'kk' ? 'Орташа қауіп' : 'Средний риск',
      color: '#fbbf24',
    },
    high: {
      label: lang === 'kk' ? 'Жоғары қауіп' : 'Высокий риск',
      color: '#f97316',
    },
    critical: {
      label: lang === 'kk' ? 'Қауіпті (Критикалық)' : 'Критический',
      color: '#f43f5e',
    },
  } satisfies ChartConfig), [lang]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{resolvedTitle}</CardTitle>
        <CardDescription>{resolvedDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          {/* One stacked column per class: each student counted once (latest result per method). */}
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              allowDecimals={false}
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="norm"
              fill="var(--color-norm)"
              stackId="a"
              maxBarSize={56}
            />
            <Bar
              dataKey="medium"
              fill="var(--color-medium)"
              stackId="a"
              maxBarSize={56}
            />
            <Bar
              dataKey="high"
              fill="var(--color-high)"
              stackId="a"
              maxBarSize={56}
            />
            <Bar
              dataKey="critical"
              fill="var(--color-critical)"
              stackId="a"
              maxBarSize={56} radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
