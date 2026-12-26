"use client";

import { Fragment, useState } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/shadcn/chart";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/toggle-group";
import { cn } from "@/lib/cn";
import { type Channel, channels } from "../../platform/model";
import { ChannelIcon } from "../../platform/shared/meta";
import { AppFrame, ScreenHeader, Scroll, steady } from "../kit";

const measures = ["Opened", "Replied"] as const;
type Measure = (typeof measures)[number];

const levels: Record<Channel, Record<Measure, number> & { cost: string; peak: number }> = {
  WhatsApp: { Opened: 78, Replied: 34, cost: "₹0.88", peak: 11 },
  Email: { Opened: 39, Replied: 9, cost: "₹0.02", peak: 9 },
  SMS: { Opened: 61, Replied: 12, cost: "₹0.18", peak: 18 },
  RCS: { Opened: 68, Replied: 24, cost: "₹0.45", peak: 20 },
};
const config = {
  WhatsApp: { label: "WhatsApp", color: "var(--whatsapp)" },
  Email: { label: "Email", color: "var(--email)" },
  SMS: { label: "SMS", color: "var(--sms)" },
  RCS: { label: "RCS", color: "var(--rcs)" },
} satisfies ChartConfig;

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const hours = Array.from({ length: 13 }, (_, index) => index + 8);
const clock = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;

const weeks = (measure: Measure) =>
  Array.from({ length: 12 }, (_, week) => ({
    week: `Week ${week + 1}`,
    ...Object.fromEntries(
      channels.map((channel, index) => {
        const base = levels[channel][measure];
        const drift = channel === "Email" ? -0.012 : 0.01;
        const noise = (steady(week * 5 + index * 31) - 0.5) * 0.16;
        return [channel, Math.round(base * (1 + drift * week + noise) * 10) / 10];
      }),
    ),
  }));

/** How likely a message is opened, by day and hour. Peaks around the channel's best hour. */
const chance = (channel: Channel, weekday: number, hour: number) => {
  const { peak, Opened } = levels[channel];
  const shape = Math.exp(-(((hour - peak) / 3.4) ** 2));
  const lunch = 0.35 * Math.exp(-(((hour - 13) / 1.6) ** 2));
  const rest = weekday > 4 ? 0.72 : 1;
  const noise = 0.9 + steady(weekday * 17 + hour) * 0.2;
  return Math.round(Opened * Math.min(1, 0.25 + 0.75 * Math.max(shape, lunch)) * rest * noise);
};

export default function Channels() {
  const [measure, setMeasure] = useState<Measure>("Opened");
  const [off, setOff] = useState<Channel[]>([]);
  const [channel, setChannel] = useState<Channel>("WhatsApp");
  const [cell, setCell] = useState<[number, number] | null>(null);

  const grid = weekdays.map((_, weekday) => hours.map((hour) => chance(channel, weekday, hour)));
  const best = Math.max(...grid.flat());
  const bestDay = grid.findIndex((row) => row.includes(best));
  const bestHour = hours[grid[bestDay]?.indexOf(best) ?? 0] ?? 8;
  const [day, hour] = cell ?? [bestDay, bestHour];

  return (
    <AppFrame name="Analytics">
      <ScreenHeader title="Channels" description="The last 12 weeks">
        <ToggleGroup
          type="single"
          variant="outline"
          value={measure}
          onValueChange={(next) => next && setMeasure(next as Measure)}
          aria-label="Measure"
        >
          {measures.map((item) => (
            <ToggleGroupItem key={item} value={item} className="px-3">
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </ScreenHeader>
      <Scroll>
        <div className="grid grid-cols-1 gap-5 p-4 @3xl/app:grid-cols-[minmax(0,1fr)_17rem] @3xl/app:p-5">
          <figure>
            <figcaption className="mb-3 font-semibold text-base">
              {measure}, as a share of delivered
            </figcaption>
            <ChartContainer config={config} className="aspect-auto h-52 w-full">
              <LineChart data={weeks(measure)} margin={{ right: 8, top: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  minTickGap={24}
                />
                <YAxis
                  width={40}
                  tick={{ fill: "var(--muted-foreground)" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value: number) => `${value}%`}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                {channels
                  .filter((item) => !off.includes(item))
                  .map((item) => (
                    <Line
                      key={item}
                      dataKey={item}
                      type="monotone"
                      dot={false}
                      strokeWidth={2.25}
                      stroke={config[item].color}
                      animationDuration={400}
                    />
                  ))}
              </LineChart>
            </ChartContainer>
          </figure>
          <ul className="self-center">
            {channels.map((item) => {
              const on = !off.includes(item);
              return (
                <li key={item}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setOff(on ? [...off, item] : off.filter((name) => name !== item))
                    }
                    className={cn(
                      "flex w-full cursor-pointer items-center gap-2.5 rounded-lg p-2.5 text-left hover:bg-accent",
                      !on && "text-muted-foreground [&_svg]:opacity-40",
                    )}
                  >
                    <ChannelIcon channel={item} />
                    <span className={cn("flex-1 font-medium", !on && "line-through")}>{item}</span>
                    <span className="text-right">
                      <span className="block font-semibold tabular-nums">
                        {levels[item][measure]}%
                      </span>
                      <span className="block text-muted-foreground text-xs">
                        {levels[item].cost} each
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <section className="border-t p-4 @3xl/app:p-5">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="mr-auto">
              <h4 className="font-semibold text-base">Best time to send</h4>
              <p className="text-muted-foreground">
                {weekdays[day]} at {clock(hour)}:{" "}
                <strong className="font-semibold text-foreground tabular-nums">
                  {grid[day]?.[hour - 8]}% opened
                </strong>
                {!cell && ", the best slot of the week"}
              </p>
            </div>
            <ToggleGroup
              type="single"
              spacing={1}
              value={channel}
              onValueChange={(next) => next && setChannel(next as Channel)}
              aria-label="Channel for the grid"
            >
              {channels.map((item) => (
                <ToggleGroupItem key={item} value={item} className="px-2.5">
                  {item}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: leaving the grid only clears the highlight */}
          <div
            className="grid grid-cols-[2.5rem_repeat(13,minmax(0,1fr))] gap-1"
            onMouseLeave={() => setCell(null)}
          >
            {weekdays.map((name, weekday) => (
              <Fragment key={name}>
                <span className="self-center text-muted-foreground text-xs">{name}</span>
                {hours.map((item, index) => {
                  const value = grid[weekday]?.[index] ?? 0;
                  const on = day === weekday && hour === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      tabIndex={on ? 0 : -1}
                      aria-label={`${name} at ${clock(item)}: ${value}% opened`}
                      onMouseEnter={() => setCell([weekday, item])}
                      onFocus={() => setCell([weekday, item])}
                      onClick={() => setCell([weekday, item])}
                      onKeyDown={(event) => {
                        const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 14, ArrowUp: -14 }[
                          event.key
                        ];
                        if (!by) return;
                        event.preventDefault();
                        const cells = [...(event.currentTarget.parentElement?.children ?? [])];
                        const target = cells[cells.indexOf(event.currentTarget) + by];
                        if (target instanceof HTMLButtonElement) target.focus();
                      }}
                      className={cn(
                        "h-6 rounded-[4px] outline-offset-1",
                        on && "ring-2 ring-foreground",
                      )}
                      style={{
                        background: `color-mix(in oklab, ${config[channel].color} ${Math.round((value / best) ** 1.6 * 100)}%, var(--secondary))`,
                      }}
                    />
                  );
                })}
              </Fragment>
            ))}
            <span />
            {hours.map((item) => (
              <span key={item} className="text-center text-muted-foreground text-xs">
                {item % 3 === 0 ? clock(item) : ""}
              </span>
            ))}
          </div>
        </section>
      </Scroll>
    </AppFrame>
  );
}
