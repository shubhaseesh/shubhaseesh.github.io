"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/shadcn/chart";
import { Label } from "@/components/shadcn/label";
import { Switch } from "@/components/shadcn/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/toggle-group";
import { cn } from "@/lib/cn";
import { owners, shortMoney } from "../../platform/model";
import { AppFrame, Person, ScreenHeader, Scroll, steady } from "../kit";

const whole = (value: number) => Math.round(value).toLocaleString("en-IN");
const metrics = {
  revenue: { label: "Revenue", base: 62_000, growth: 0.006, format: shortMoney, mean: false },
  leads: { label: "New leads", base: 34, growth: 0.004, format: whole, mean: false },
  reply: {
    label: "Reply rate",
    base: 41,
    growth: 0.0012,
    format: (value: number) => `${value.toFixed(1)}%`,
    mean: true,
  },
  hours: {
    label: "Hours to first reply",
    base: 5.2,
    growth: -0.0035,
    format: (value: number) => `${value.toFixed(1)}h`,
    mean: true,
  },
} as const;
type Metric = keyof typeof metrics;
const keys = Object.keys(metrics) as Metric[];

const length = 180;
const end = new Date(2026, 4, 1).getTime();
const day = 86_400_000;

/** Half a year of made-up days: slow growth, quieter Sundays and a festival bump. */
const days = Array.from({ length }, (_, index) => {
  const date = new Date(end - (length - 1 - index) * day);
  const weekend = date.getDay() === 0 ? 0.62 : date.getDay() === 6 ? 0.82 : 1;
  const festival = 1 + 0.55 * Math.exp(-(((index - 138) / 6) ** 2));
  const value = (key: Metric, seed: number) => {
    const { base, growth, mean } = metrics[key];
    const noise = 1 + (steady(index * 7 + seed) - 0.5) * (mean ? 0.14 : 0.36);
    return base * (1 + growth * index) * noise * (mean ? 1 : weekend * festival);
  };
  return {
    date: date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    revenue: value("revenue", 1),
    leads: value("leads", 2),
    reply: value("reply", 3),
    hours: value("hours", 4),
  };
});

const sum = (list: typeof days, key: Metric) => {
  const total = list.reduce((all, item) => all + item[key], 0);
  return metrics[key].mean ? total / (list.length || 1) : total;
};

export default function Overview() {
  const [range, setRange] = useState(30);
  const [metric, setMetric] = useState<Metric>("revenue");
  const [compare, setCompare] = useState(true);
  const now = days.slice(-range);
  const before = days.slice(-range * 2, -range);
  const chosen = metrics[metric];
  const data = now.map((item, index) => ({
    date: item.date,
    now: item[metric],
    before: before[index]?.[metric],
  }));
  const config = {
    now: { label: `Last ${range} days`, color: "var(--chart-1)" },
    before: { label: `${range} days before`, color: "var(--muted-foreground)" },
  } satisfies ChartConfig;

  return (
    <AppFrame name="Analytics">
      <ScreenHeader title="Overview" description={`${now[0]?.date} to ${now.at(-1)?.date}`}>
        <div className="mr-2 flex items-center gap-2">
          <Switch id="overview-compare" checked={compare} onCheckedChange={setCompare} />
          <Label htmlFor="overview-compare">Compare</Label>
        </div>
        <ToggleGroup
          type="single"
          variant="outline"
          value={String(range)}
          onValueChange={(next) => next && setRange(Number(next))}
          aria-label="Range"
        >
          {[7, 30, 90].map((item) => (
            <ToggleGroupItem key={item} value={String(item)} className="px-3">
              {item} days
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </ScreenHeader>
      <Scroll>
        <div className="grid grid-cols-2 border-b @4xl/app:grid-cols-4">
          {keys.map((key) => {
            const { label, format } = metrics[key];
            const [value, old] = [sum(now, key), sum(before, key)];
            const change = ((value - old) / old) * 100;
            const good = key === "hours" ? change < 0 : change > 0;
            const Arrow = change > 0 ? ArrowUpRight : ArrowDownRight;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={metric === key}
                onClick={() => setMetric(key)}
                className={cn(
                  "relative cursor-pointer border-r p-4 text-left transition-colors last:border-r-0 hover:bg-subtle @max-4xl/app:border-b",
                  metric === key &&
                    "bg-subtle after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-chart-1",
                )}
              >
                <span className="block text-muted-foreground">{label}</span>
                <span className="mt-1 block font-semibold text-2xl tabular-nums">
                  {format(value)}
                </span>
                <span className="mt-1 flex items-center gap-1 tabular-nums">
                  <Arrow
                    aria-hidden
                    className={cn("size-4", good ? "text-stage-won" : "text-destructive")}
                  />
                  {Math.abs(change).toFixed(1)}%
                  <span className="sr-only">{change > 0 ? "up" : "down"}</span>
                  <span className="text-muted-foreground @max-5xl/app:hidden">
                    on the {range} days before
                  </span>
                </span>
                <LineChart
                  aria-hidden
                  width={80}
                  height={32}
                  data={now}
                  accessibilityLayer={false}
                  className="!absolute top-4 right-4 @max-5xl/app:hidden"
                >
                  <Line
                    dataKey={key}
                    dot={false}
                    isAnimationActive={false}
                    stroke="var(--chart-1)"
                    strokeWidth={1.5}
                  />
                </LineChart>
              </button>
            );
          })}
        </div>

        <figure className="p-4 @3xl/app:p-5">
          <figcaption className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="mr-auto font-semibold text-base">{chosen.label} by day</span>
            <span className="flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-4 bg-chart-1" />
              {config.now.label}
            </span>
            {compare && (
              <span className="flex items-center gap-2 text-muted-foreground">
                <span
                  aria-hidden
                  className="w-4 border-muted-foreground border-t-2 border-dashed"
                />
                {config.before.label}
              </span>
            )}
          </figcaption>
          <ChartContainer config={config} className="aspect-auto h-60 w-full">
            <AreaChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
              <defs>
                <linearGradient id="overview-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                minTickGap={36}
                tickMargin={8}
              />
              <YAxis
                width={52}
                tick={{ fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value: number) => chosen.format(value)}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value, name) => (
                      <span className="flex w-full justify-between gap-6">
                        <span className="text-muted-foreground">
                          {config[name as "now" | "before"]?.label}
                        </span>
                        <span className="font-semibold tabular-nums">
                          {chosen.format(Number(value))}
                        </span>
                      </span>
                    )}
                  />
                }
              />
              {compare && (
                <Area
                  dataKey="before"
                  type="monotone"
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 4"
                  fill="none"
                  strokeWidth={1.5}
                  animationDuration={400}
                />
              )}
              <Area
                dataKey="now"
                type="monotone"
                stroke="var(--chart-1)"
                fill="url(#overview-fill)"
                strokeWidth={2}
                animationDuration={400}
              />
            </AreaChart>
          </ChartContainer>
        </figure>

        <Team range={range} />
      </Scroll>
    </AppFrame>
  );
}

function Team({ range }: { range: number }) {
  const total = sum(days.slice(-range), "revenue");
  const share = owners.map((name, index) => ({
    name,
    part: [0.43, 0.34, 0.23][index] ?? 0,
    deals: Math.round(range * ([0.42, 0.37, 0.21][index] ?? 0)) + 1,
  }));
  return (
    <section className="border-t p-4 @3xl/app:p-5">
      <h4 className="mb-3 font-semibold text-base">Who brought it in</h4>
      <ul className="space-y-2.5">
        {share.map(({ name, part, deals }) => (
          <li key={name} className="flex items-center gap-3">
            <Person name={name} />
            <span className="w-28 truncate font-medium">{name}</span>
            <span className="h-2.5 min-w-10 flex-1 overflow-hidden rounded-full bg-secondary">
              <span
                className="block h-full rounded-full bg-chart-1 transition-[width] duration-500"
                style={{ width: `${(part / 0.43) * 100}%` }}
              />
            </span>
            <span className="w-16 text-right font-medium tabular-nums">
              {shortMoney(total * part)}
            </span>
            <span className="w-16 text-right text-muted-foreground tabular-nums @max-2xl/app:hidden">
              {deals} deals
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
