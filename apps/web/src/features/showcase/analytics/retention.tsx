"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/toggle-group";
import { cn } from "@/lib/cn";
import { AppFrame, ScreenHeader, Scroll, steady } from "../kit";

const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];

/** Later groups stay longer, and money kept falls slower than people because some buy more. */
const cohorts = months.map((month, row) => ({
  month,
  size: 38 + Math.round(steady(row + 3) * 26) + row * 2,
  kept: Array.from({ length: months.length - row }, (_, age) => {
    if (age === 0) return { people: 100, money: 100 };
    const floor = 0.42 + row * 0.022;
    const curve = floor + (1 - floor) * Math.exp(-age / 2.6);
    const noise = (steady(row * 13 + age) - 0.5) * 0.05;
    return {
      people: Math.round((curve + noise) * 100),
      money: Math.round((curve + noise + age * 0.034) * 100),
    };
  }),
}));

export default function Retention() {
  const [measure, setMeasure] = useState<"people" | "money">("people");
  const [cell, setCell] = useState<[number, number]>([0, 6]);
  const [row, age] = cell;
  const cohort = cohorts[row];
  const line = cohort?.kept ?? [];
  const value = line[age]?.[measure] ?? 0;
  const average = (at: number) => {
    const list = cohorts.flatMap(({ kept }) => kept[at]?.[measure] ?? []);
    return list.reduce((sum, item) => sum + item, 0) / (list.length || 1);
  };
  const point = (item: number, index: number) =>
    `${(index / 11) * 400},${100 - Math.min(item, 120) * 0.8}`;

  return (
    <AppFrame name="Analytics">
      <ScreenHeader
        title="Retention"
        description={`${Math.round(average(3))}% are still here after three months`}
      >
        <ToggleGroup
          type="single"
          variant="outline"
          value={measure}
          onValueChange={(next) => next && setMeasure(next as "people" | "money")}
          aria-label="Measure"
        >
          <ToggleGroupItem value="people" className="px-3">
            Customers
          </ToggleGroupItem>
          <ToggleGroupItem value="money" className="px-3">
            Revenue
          </ToggleGroupItem>
        </ToggleGroup>
      </ScreenHeader>
      <Scroll>
        <div className="grid items-center gap-5 border-b p-5 @3xl/app:grid-cols-[2fr_3fr]">
          <div aria-live="polite">
            <p className="font-semibold text-4xl tabular-nums">{value}%</p>
            <p className="mt-1">
              of the {measure === "people" ? `${cohort?.size} customers` : "revenue from customers"}{" "}
              who joined in {cohort?.month}{" "}
              {age === 0
                ? "in their first month"
                : `${measure === "people" ? "were" : "was"} still there after ${age} ${age === 1 ? "month" : "months"}`}
              .
            </p>
          </div>
          <svg
            viewBox="-4 0 408 104"
            role="img"
            aria-label={`${cohort?.month} group by month, against the average`}
            className="h-28 w-full"
            preserveAspectRatio="none"
          >
            <polyline
              points={months.map((_, index) => point(average(index), index)).join(" ")}
              fill="none"
              stroke="var(--muted-foreground)"
              strokeDasharray="4 4"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            />
            <polyline
              points={line.map((item, index) => point(item[measure], index)).join(" ")}
              fill="none"
              stroke="var(--chart-1)"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={(age / 11) * 400}
              x2={(age / 11) * 400}
              y1="0"
              y2="104"
              stroke="var(--chart-1)"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className="overflow-x-auto overscroll-x-contain p-5">
          <table className="w-full min-w-[46rem] border-separate border-spacing-0.5 tabular-nums">
            <caption className="sr-only">Share kept by joining month and age in months</caption>
            <thead className="text-muted-foreground text-xs">
              <tr>
                <th scope="col" className="w-16 text-left font-medium">
                  Joined
                </th>
                <th scope="col" className="w-12 pr-3 text-right font-medium">
                  Size
                </th>
                {months.map((month, index) => (
                  <th key={month} scope="col" className="pb-1 font-medium">
                    {index === 0 ? "Start" : `${index} mo`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cohorts.map(({ month, size, kept }, rowIndex) => (
                <tr key={month}>
                  <th
                    scope="row"
                    className={cn("text-left font-medium", rowIndex === row && "underline")}
                  >
                    {month}
                  </th>
                  <td className="pr-3 text-right text-muted-foreground">{size}</td>
                  {kept.map((item, index) => {
                    const share = item[measure];
                    // Two bands with a gap: the shades between them are too close to both text colours.
                    const strength =
                      share < 77
                        ? Math.max(6, (share - 40) * 1.24)
                        : Math.min(100, 76 + (share - 77) * 1.05);
                    const on = rowIndex === row && index === age;
                    return (
                      <td key={months[index]} className="p-0">
                        <button
                          type="button"
                          tabIndex={on ? 0 : -1}
                          aria-label={`${month}, ${index} months: ${share}%`}
                          onMouseEnter={() => setCell([rowIndex, index])}
                          onFocus={() => setCell([rowIndex, index])}
                          className={cn(
                            "h-7 w-full cursor-pointer rounded-[4px] text-xs",
                            on && "ring-2 ring-foreground",
                          )}
                          style={{
                            background: `color-mix(in oklab, var(--primary) ${strength}%, var(--background))`,
                            color:
                              strength > 60 ? "var(--primary-foreground)" : "var(--foreground)",
                          }}
                        >
                          {share}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Scroll>
    </AppFrame>
  );
}
