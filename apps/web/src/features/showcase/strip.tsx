"use client";

import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import {
  type ComponentType,
  createContext,
  lazy,
  type ReactNode,
  Suspense,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/shadcn/button";
import { Skeleton } from "@/components/shadcn/skeleton";
import { cn } from "@/lib/cn";

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export type Screen = {
  id: string;
  title: string;
  icon: Icon;
  /** One thing worth trying, shown above the strip while this screen is in view. */
  hint: string;
  view: ComponentType;
};

/** Each screen is its own download, fetched when a visitor gets close to it. */
export const screen = (
  id: string,
  title: string,
  icon: Icon,
  hint: string,
  load: () => Promise<{ default: ComponentType }>,
): Screen => ({ id, title, icon, hint, view: lazy(load) });

type StripValue = { screens: Screen[]; current: string; go: (id: string) => void };
const StripContext = createContext<StripValue | null>(null);

/** Lets a screen slide the strip to one of its neighbours, so in-app menus really navigate. */
export function useStrip() {
  const value = useContext(StripContext);
  if (!value) throw new Error("useStrip needs a Strip above it");
  return value;
}

/** The `current` screen is fixed per frame: each frame's menu marks the frame it sits in. */
function FrameContext({ current, children }: { current: string; children: ReactNode }) {
  const strip = useStrip();
  return <StripContext.Provider value={{ ...strip, current }}>{children}</StripContext.Provider>;
}

export function Strip({ label, screens }: { label: string; screens: Screen[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  /** How many frames have been loaded so far. Zero until the strip nears the window. */
  const [loaded, setLoaded] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setLoaded((count) => Math.max(count, 2));
        observer.disconnect();
      },
      { rootMargin: "500px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      // An open menu or dialog handles its own Escape first.
      if (event.key === "Escape" && !event.defaultPrevented) setExpanded(null);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [expanded]);

  const show = (index: number) => {
    const element = track.current;
    const frame = element?.children[index] as HTMLElement | undefined;
    const first = element?.children[0] as HTMLElement | undefined;
    if (!element || !frame || !first) return;
    setLoaded((count) => Math.max(count, index + 2));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({
      left: frame.offsetLeft - first.offsetLeft,
      behavior: calm ? "auto" : "smooth",
    });
  };

  const go = (id: string) => {
    const index = screens.findIndex((item) => item.id === id);
    if (index < 0) return;
    if (expanded) setExpanded(id);
    show(index);
  };

  const onScroll = () => {
    const element = track.current;
    if (!element) return;
    const frames = [...element.children] as HTMLElement[];
    const start = frames[0]?.offsetLeft ?? 0;
    const distance = frames.map((frame) => Math.abs(frame.offsetLeft - start - element.scrollLeft));
    // The last frame may not reach the left edge, so the end of the track counts as the last one.
    const atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 4;
    const index = atEnd ? frames.length - 1 : distance.indexOf(Math.min(...distance));
    if (index === active) return;
    setActive(index);
    setLoaded((count) => Math.max(count, index + 2));
  };

  const now = screens[active];

  return (
    <StripContext.Provider value={{ screens, current: now?.id ?? "", go }}>
      <div className="wrap">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <ul
            aria-label={`${label} screens`}
            className="-mx-1 flex min-w-0 max-w-full gap-1 overflow-x-auto p-1"
          >
            {screens.map((item, index) => (
              <li key={item.id} className="shrink-0">
                <button
                  type="button"
                  aria-current={index === active || undefined}
                  onClick={() => show(index)}
                  className={cn(
                    "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3.5 font-semibold transition-colors",
                    index === active ? "bg-ink text-ground" : "hover:bg-ink/8",
                  )}
                >
                  <item.icon aria-hidden className="size-4" />
                  {item.title}
                </button>
              </li>
            ))}
          </ul>
          <div className="ml-auto flex items-center gap-1.5 max-sm:hidden">
            <Button
              variant="outline"
              size="icon-lg"
              aria-label={`Previous ${label} screen`}
              disabled={active === 0}
              onClick={() => show(active - 1)}
            >
              <ArrowLeft aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="icon-lg"
              aria-label={`Next ${label} screen`}
              disabled={active === screens.length - 1}
              onClick={() => show(active + 1)}
            >
              <ArrowRight aria-hidden />
            </Button>
            <Button
              variant="outline"
              size="lg"
              aria-label={`Open ${now?.title} full screen`}
              onClick={() => now && setExpanded(now.id)}
            >
              <Maximize2 aria-hidden />
              Full screen
            </Button>
          </div>
        </div>
        <div className="mt-3 mb-5 flex min-h-12 items-center gap-3 sm:min-h-0">
          <p className="flex-1 text-muted">{now?.hint}</p>
          <Button
            variant="outline"
            size="icon-lg"
            className="sm:hidden"
            aria-label={`Open ${now?.title} full screen`}
            onClick={() => now && setExpanded(now.id)}
          >
            <Maximize2 aria-hidden />
          </Button>
        </div>
      </div>

      <ul
        ref={track}
        onScroll={onScroll}
        aria-label={`${label}, scrolls sideways`}
        className="strip flex snap-x snap-mandatory gap-5 overflow-x-auto pb-6"
      >
        {screens.map((item, index) => {
          const open = expanded === item.id;
          return (
            <li key={item.id} className="strip-frame shrink-0 snap-start">
              <section
                aria-label={`${label}: ${item.title}`}
                className={cn(
                  "flex flex-col overflow-hidden bg-background text-foreground text-sm leading-normal",
                  open
                    ? "fixed inset-0 z-40"
                    : "h-full rounded-xl border shadow-[0_24px_48px_-32px_rgb(38_18_58/0.45)]",
                )}
              >
                {open && (
                  <div className="flex items-center justify-between bg-rail py-1.5 pr-2 pl-4 text-on-rail">
                    <p className="font-semibold">{item.title}</p>
                    <button
                      type="button"
                      // biome-ignore lint/a11y/noAutofocus: the visitor just opened this view, so focus moves into it
                      autoFocus
                      onClick={() => setExpanded(null)}
                      className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-3 font-semibold hover:bg-on-rail/15"
                    >
                      Close
                      <X aria-hidden className="size-4" />
                    </button>
                  </div>
                )}
                <div className="@container/app relative min-h-0 flex-1">
                  {index < loaded ? (
                    <Suspense fallback={<Loading />}>
                      <FrameContext current={item.id}>
                        <item.view />
                      </FrameContext>
                    </Suspense>
                  ) : (
                    <Loading />
                  )}
                </div>
              </section>
            </li>
          );
        })}
      </ul>
    </StripContext.Provider>
  );
}

function Loading() {
  return (
    <div aria-hidden className="flex h-full gap-6 p-6">
      <div className="w-44 space-y-3 @max-2xl/app:hidden">
        <Skeleton className="h-9" />
        <Skeleton className="h-9" />
        <Skeleton className="h-9 w-3/4" />
      </div>
      <div className="flex flex-1 flex-col gap-5">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="flex-1" />
      </div>
    </div>
  );
}
