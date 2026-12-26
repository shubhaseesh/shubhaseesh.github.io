"use client";

import type { ComponentProps, ReactNode } from "react";
import { Avatar, AvatarFallback } from "@/components/shadcn/avatar";
import { Badge } from "@/components/shadcn/badge";
import { cn } from "@/lib/cn";
import type { Channel, Stage } from "../platform/model";
import { ChannelIcon, channelMeta, stageMeta } from "../platform/shared/meta";
import { useStrip } from "./strip";

/** Menu on the left, screen on the right. The menu slides the strip to the screen you pick. */
export function AppFrame({
  name,
  children,
  aside,
}: {
  name: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  const { screens, current, go } = useStrip();
  return (
    <div className="flex h-full">
      <aside className="flex w-14 shrink-0 flex-col border-r bg-subtle p-2 @max-2xl/app:hidden @5xl/app:w-52 @5xl/app:p-3">
        <div className="mb-4 flex items-center gap-2.5 px-1 py-1">
          <Petal />
          <span className="font-semibold leading-tight @max-5xl/app:hidden">
            Petal Studio
            <span className="block font-normal text-muted-foreground text-xs">{name}</span>
          </span>
        </div>
        <ul className="space-y-0.5">
          {screens.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                title={item.title}
                aria-label={item.title}
                aria-current={item.id === current ? "page" : undefined}
                onClick={() => go(item.id)}
                className={cn(
                  "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-left font-medium transition-colors @max-5xl/app:justify-center @max-5xl/app:px-0",
                  item.id === current
                    ? "bg-background shadow-xs ring-1 ring-border"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <item.icon aria-hidden className="size-4 shrink-0" />
                <span className="truncate @max-5xl/app:hidden">{item.title}</span>
              </button>
            </li>
          ))}
        </ul>
        {aside && <div className="mt-auto @max-5xl/app:hidden">{aside}</div>}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

/** The demo company's mark: five petals. */
export function Petal({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="8" className="fill-rail" />
      {[0, 72, 144, 216, 288].map((turn) => (
        <ellipse
          key={turn}
          cx="16"
          cy="10"
          rx="3.6"
          ry="5.4"
          transform={`rotate(${turn} 16 16)`}
          fill="#f7a8c9"
        />
      ))}
      <circle cx="16" cy="16" r="2.4" fill="#f3c66b" />
    </svg>
  );
}

export function ScreenHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3 @3xl/app:px-5">
      <div className="min-w-40 flex-1">
        <h3 className="font-semibold text-lg leading-tight">{title}</h3>
        {description && <p className="truncate text-muted-foreground">{description}</p>}
      </div>
      {children && (
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">{children}</div>
      )}
    </header>
  );
}

const hues = [
  "bg-stage-new/30",
  "bg-stage-contacted/35",
  "bg-stage-qualified/30",
  "bg-stage-proposal/35",
  "bg-stage-won/30",
  "bg-field",
];

/** Initials on a colour picked from the name, so the same person always looks the same. */
export function Person({
  name,
  className,
  ...props
}: ComponentProps<typeof Avatar> & { name: string }) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const hue = hues[[...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % hues.length];
  return (
    <Avatar aria-hidden className={className} {...props}>
      {/* Drawn by CSS, so the letters never become part of a button's name. */}
      <AvatarFallback
        data-initials={initials}
        className={cn(
          "font-semibold text-foreground text-xs before:content-[attr(data-initials)]",
          hue,
        )}
      />
    </Avatar>
  );
}

export function StageTag({ stage }: { stage: Stage }) {
  return (
    <Badge variant="outline" className="gap-1.5 bg-background">
      <Dot className={stageMeta[stage].dot} />
      {stage}
    </Badge>
  );
}

export function ChannelTag({ channel }: { channel: Channel }) {
  return (
    <Badge variant="secondary" className={cn("gap-1.5", channelMeta[channel].tint)}>
      <ChannelIcon channel={channel} className="size-3" />
      {channel}
    </Badge>
  );
}

export function Dot({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <span
      aria-hidden
      style={style}
      className={cn("inline-block size-2 shrink-0 rounded-full", className)}
    />
  );
}

/** A scrolling area that keeps sideways swipes to itself, so it never drags the strip along. */
export function Scroll({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("relative min-h-0 flex-1 overflow-auto overscroll-x-contain", className)}
      {...props}
    />
  );
}

/** A stable number between 0 and 1 from a seed, so made-up data is the same on every visit. */
export function steady(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** A row of choices where one is on. Tabs are only for switching panels, so this uses buttons. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  children,
  className,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  children?: (option: T) => ReactNode;
  className?: string;
}) {
  return (
    <fieldset
      aria-label={label}
      className={cn(
        "relative flex h-9 min-w-0 max-w-full shrink-0 gap-0.5 overflow-x-auto rounded-lg bg-secondary p-[3px]",
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-2.5 font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm [&_svg]:size-4"
        >
          {children ? children(option) : option}
        </button>
      ))}
    </fieldset>
  );
}
