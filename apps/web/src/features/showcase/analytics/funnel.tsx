"use client";

import { Lightbulb } from "lucide-react";
import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { cn } from "@/lib/cn";
import { AppFrame, ScreenHeader, Scroll } from "../kit";

const segments = {
  "All sources": [2480, 1736, 903, 497, 219],
  Referral: [410, 344, 233, 161, 97],
  "WhatsApp ad": [1130, 802, 372, 181, 64],
  Website: [940, 590, 298, 155, 58],
};
type Segment = keyof typeof segments;

const steps = [
  { name: "New", dot: "var(--stage-new)", days: 0.4 },
  { name: "Contacted", dot: "var(--stage-contacted)", days: 2.1 },
  { name: "Qualified", dot: "var(--stage-qualified)", days: 4.6 },
  { name: "Proposal", dot: "var(--stage-proposal)", days: 8.3 },
  { name: "Won", dot: "var(--stage-won)", days: 0 },
];

const reasons = [
  [
    ["Phone number does not work", 46],
    ["No reply after three tries", 38],
    ["Not a business", 16],
  ],
  [
    ["Only comparing prices", 41],
    ["No budget this year", 33],
    ["Wrong person", 26],
  ],
  [
    ["Needs a feature we lack", 44],
    ["Decided to wait", 31],
    ["Went silent", 25],
  ],
  [
    ["Price was too high", 48],
    ["Chose another product", 34],
    ["Went silent", 18],
  ],
] as [string, number][][];

const tips = [
  "Numbers from WhatsApp ads are already verified. Asking for WhatsApp instead of a phone number removes most of this loss.",
  "Showing a price range in the first message lets people without a budget leave earlier, and saves the call.",
  "These people have a real need and a budget, so each loss costs more than an earlier one. A short call here is worth more than any message.",
  "Deals that got a second message within three days closed twice as often in this sample.",
];

export default function Funnel() {
  const [segment, setSegment] = useState<Segment>("All sources");
  const [step, setStep] = useState(2);
  const counts = segments[segment];
  const top = counts[0] ?? 1;
  const at = Math.min(step, reasons.length - 1);
  const [here, next] = [counts[at] ?? 1, counts[at + 1] ?? 0];
  const lost = here - next;
  // The last reason takes what is left, so the rounded counts add up to the total.
  const shares = reasons[at] ?? [];
  const rounded = shares.map(([, share]) => Math.round((lost * share) / 100));
  const amounts = rounded.map((count, index) =>
    index === rounded.length - 1
      ? lost - rounded.slice(0, -1).reduce((total, item) => total + item, 0)
      : count,
  );

  return (
    <AppFrame name="Analytics">
      <ScreenHeader
        title="Funnel"
        description={`${(((counts.at(-1) ?? 0) / top) * 100).toFixed(1)}% of new leads become customers`}
      >
        <Select value={segment} onValueChange={(value) => setSegment(value as Segment)}>
          <SelectTrigger aria-label="Source" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.keys(segments).map((item) => (
              <SelectItem key={item} value={item}>
                {item}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ScreenHeader>
      <Scroll>
        <div className="overflow-x-auto overscroll-x-contain p-5">
          <div className="flex min-w-[38rem]">
            {steps.map((item, index) => {
              const count = counts[index] ?? 0;
              const after = counts[index + 1] ?? count;
              const [left, right] = [count / top, after / top];
              const last = index === steps.length - 1;
              return (
                <button
                  key={item.name}
                  type="button"
                  disabled={last}
                  aria-pressed={!last && at === index}
                  onClick={() => setStep(index)}
                  className={cn(
                    "group flex-1 cursor-pointer rounded-lg border border-transparent p-2 text-left transition-colors disabled:cursor-default",
                    !last && "hover:bg-subtle",
                    !last && at === index && "border-border bg-subtle",
                  )}
                >
                  <span className="flex items-center gap-2 font-medium">
                    <span
                      aria-hidden
                      className="size-2 rounded-full"
                      style={{ background: item.dot }}
                    />
                    {item.name}
                  </span>
                  <span className="mt-0.5 block font-semibold text-xl tabular-nums">
                    {count.toLocaleString("en-IN")}
                  </span>
                  <svg
                    aria-hidden
                    viewBox="0 0 100 160"
                    preserveAspectRatio="none"
                    className="-mx-2 my-2 h-44 w-[calc(100%+1rem)]"
                  >
                    <path
                      d={`M0 ${80 - left * 78} C 45 ${80 - left * 78}, 55 ${80 - right * 78}, 100 ${80 - right * 78} L 100 ${80 + right * 78} C 55 ${80 + right * 78}, 45 ${80 + left * 78}, 0 ${80 + left * 78} Z`}
                      fill={item.dot}
                      opacity={at === index && !last ? 0.95 : 0.6}
                      style={{ transition: "d 400ms ease, opacity 200ms" }}
                    />
                  </svg>
                  <span className="block text-muted-foreground tabular-nums">
                    {last ? "Customers" : `${Math.round((after / count) * 100)}% go on`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <div
          aria-live="polite"
          className="grid grid-cols-1 gap-6 border-t p-5 @3xl/app:grid-cols-[3fr_2fr]"
        >
          <div>
            <h4 className="font-semibold text-base">
              Why {lost.toLocaleString("en-IN")} deals stopped at {steps[at]?.name}
            </h4>
            <ul className="mt-4 space-y-3">
              {shares.map(([reason, share], index) => (
                <li key={reason}>
                  <span className="flex justify-between">
                    <span>{reason}</span>
                    <span className="tabular-nums">
                      <span className="font-medium">{amounts[index]}</span>
                      <span className="text-muted-foreground"> ({share}%)</span>
                    </span>
                  </span>
                  <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-secondary">
                    <span
                      className="block h-full rounded-full transition-[width] duration-500"
                      style={{ width: `${share}%`, background: steps[at]?.dot }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <div className="flex gap-3 rounded-lg bg-stage-contacted/15 p-4">
              <Lightbulb aria-hidden className="mt-0.5 size-5 shrink-0" />
              <p>{tips[at]}</p>
            </div>
            <p className="text-muted-foreground">
              Deals spend{" "}
              <strong className="font-semibold text-foreground">{steps[at]?.days} days</strong> in{" "}
              {steps[at]?.name} on average.
            </p>
          </div>
        </div>
      </Scroll>
    </AppFrame>
  );
}
