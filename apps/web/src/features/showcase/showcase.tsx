"use client";

import {
  Bot,
  ChartLine,
  ChartSpline,
  CircleUser,
  Columns3,
  FileUp,
  Filter,
  GitBranch,
  Grid3x3,
  History,
  Inbox,
  KeyRound,
  Layers,
  LayoutTemplate,
  type LucideIcon,
  MessageSquareText,
  MessagesSquare,
  MousePointerClick,
  Palette,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  Table2,
  TextCursorInput,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Toaster } from "@/components/shadcn/sonner";
import { TooltipProvider } from "@/components/shadcn/tooltip";
import { usePlatform } from "../platform/store";
import { type Screen, Strip, screen } from "./strip";

type Group = { id: string; title: string; text: string; icon: LucideIcon; screens: Screen[] };

const groups: Group[] = [
  {
    id: "crm",
    title: "CRM",
    icon: Users,
    text: "Where each customer stands, who owns the deal and what was said last. All four screens read the same records, so a change in one shows up in the others.",
    screens: [
      screen(
        "pipeline",
        "Pipeline",
        Columns3,
        "Drag a card to another stage. If a workflow listens to that stage, it starts.",
        () => import("./crm/pipeline"),
      ),
      screen(
        "contacts",
        "Contacts",
        Table2,
        "Sort a column, select a few rows, then change their stage together.",
        () => import("./crm/contacts"),
      ),
      screen(
        "record",
        "Contact record",
        CircleUser,
        "Click a value to edit it, or press a stage to move the deal.",
        () => import("./crm/record"),
      ),
      screen(
        "inbox",
        "Inbox",
        Inbox,
        "Send a message. The other side reads it and writes back.",
        () => import("./crm/inbox"),
      ),
    ],
  },
  {
    id: "component-library",
    title: "Component library",
    icon: Layers,
    text: "The parts every screen on this page is made of. Built on shadcn/ui and Radix, and restyled with one set of tokens.",
    screens: [
      screen(
        "playground",
        "Playground",
        SlidersHorizontal,
        "Pick a component, change its props and copy the code.",
        () => import("./library/playground"),
      ),
      screen(
        "theme",
        "Theme",
        Palette,
        "Change the colour, corners or density and watch every component follow.",
        () => import("./library/theme"),
      ),
      screen(
        "forms",
        "Forms",
        TextCursorInput,
        "Submit it empty first to see how errors are shown.",
        () => import("./library/forms"),
      ),
      screen(
        "overlays",
        "Overlays",
        MousePointerClick,
        "Open each one with the keyboard too: Tab, Enter, arrows, Escape.",
        () => import("./library/overlays"),
      ),
      screen(
        "display",
        "Data and feedback",
        Grid3x3,
        "Switch between loaded, loading, empty and error.",
        () => import("./library/display"),
      ),
    ],
  },
  {
    id: "workflows",
    title: "Workflows",
    icon: GitBranch,
    text: "What happens after a deal moves: check something, wait a few days, send a message. No code needed to change it.",
    screens: [
      screen(
        "builder",
        "Builder",
        GitBranch,
        "Press a plus on the canvas to add a step, then run a test and follow it down.",
        () => import("./workflows/builder"),
      ),
      screen(
        "runs",
        "Runs",
        History,
        "Skip to the next day and scheduled steps get sent.",
        () => import("./workflows/runs"),
      ),
      screen(
        "recipes",
        "Recipes",
        LayoutTemplate,
        "Use a recipe and it opens in the builder, ready to edit.",
        () => import("./workflows/recipes"),
      ),
    ],
  },
  {
    id: "analytics",
    title: "Analytics",
    icon: ChartSpline,
    text: "From one headline number down to the hour of the day a message gets opened. Every chart answers to its filters.",
    screens: [
      screen(
        "overview",
        "Overview",
        ChartLine,
        "Press a number at the top to chart it, and change the range.",
        () => import("./analytics/overview"),
      ),
      screen(
        "funnel",
        "Funnel",
        Filter,
        "Press a step to see why deals stop there.",
        () => import("./analytics/funnel"),
      ),
      screen(
        "channels",
        "Channels",
        Send,
        "Hide a channel in the legend, or point at an hour in the grid.",
        () => import("./analytics/channels"),
      ),
      screen(
        "retention",
        "Retention",
        Grid3x3,
        "Point at a cell to follow one group of customers through the year.",
        () => import("./analytics/retention"),
      ),
    ],
  },
  {
    id: "ai-chat",
    title: "AI chat",
    icon: Sparkles,
    text: "An assistant that works on the CRM above. It looks things up in the same records, shows what it used, and lets you pick the model.",
    screens: [
      screen(
        "chat",
        "Chat",
        MessagesSquare,
        "Ask which deals need attention, then switch the model and ask again.",
        () => import("./assistant/chat"),
      ),
      screen(
        "compare",
        "Compare models",
        Columns3,
        "Send one question to three models and keep the best answer.",
        () => import("./assistant/compare"),
      ),
      screen(
        "agent",
        "Agent setup",
        Bot,
        "Change the tone or take away a tool. The preview answers differently.",
        () => import("./assistant/agent"),
      ),
    ],
  },
  {
    id: "messages-and-settings",
    title: "Messages and settings",
    icon: MessageSquareText,
    text: "The quieter screens that a product like this depends on.",
    screens: [
      screen(
        "composer",
        "Message composer",
        MessageSquareText,
        "Write once, then switch the phone between WhatsApp, email, SMS and RCS.",
        () => import("./messaging/composer"),
      ),
      screen(
        "import",
        "Import contacts",
        FileUp,
        "Match the columns, fix the two bad rows and bring them into the CRM.",
        () => import("./messaging/import"),
      ),
      screen(
        "access",
        "Team access",
        KeyRound,
        "Change what a role may do. Some permissions switch others on.",
        () => import("./messaging/access"),
      ),
    ],
  },
];

export function Showcase() {
  const reset = usePlatform((state) => state.reset);
  const [current, setCurrent] = useState(groups[0]?.id);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    usePlatform.persist.rehydrate();
  }, []);

  // The part that crosses a line 40% down the window is the one being read.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting);
        if (seen) setCurrent(seen.target.id);
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    for (const { id } of groups) {
      const part = document.getElementById(id);
      if (part) observer.observe(part);
    }
    return () => observer.disconnect();
  }, []);

  // On a phone the menu is wider than the screen, so it follows along.
  useEffect(() => {
    const menu = list.current;
    const link = menu?.querySelector<HTMLElement>(`[href="#${current}"]`);
    if (!menu || !link) return;
    const box = menu.getBoundingClientRect();
    const left = link.getBoundingClientRect().left - box.left + menu.scrollLeft;
    menu.scrollTo({ left: left - (box.width - link.offsetWidth) / 2 });
  }, [current]);

  return (
    <TooltipProvider delayDuration={300}>
      <nav
        aria-label="Parts of this project"
        className="sticky top-0 z-30 bg-ink text-ground shadow-lg"
      >
        <div className="wrap flex items-center gap-3 py-2">
          <ul ref={list} className="-mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto p-1">
            {groups.map(({ id, title, icon: Icon }) => (
              <li key={id} className="shrink-0">
                <a
                  href={`#${id}`}
                  aria-current={id === current ? "location" : undefined}
                  className="flex min-h-11 items-center gap-2 rounded-lg px-3.5 font-bold transition-colors hover:bg-ground/15 aria-[current]:bg-field aria-[current]:text-on-field xl:text-lg"
                >
                  <Icon aria-hidden className="size-5" />
                  {title}
                </a>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={reset}
            className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 hover:bg-ground/15"
          >
            <RotateCcw aria-hidden className="size-4" />
            <span className="max-xl:sr-only">Reset sample data</span>
          </button>
        </div>
      </nav>

      {groups.map(({ id, title, text, screens }, index) => (
        <section
          key={id}
          id={id}
          aria-labelledby={`${id}-title`}
          className={
            index % 2 ? "scroll-mt-16 bg-haze py-16 sm:py-20" : "scroll-mt-16 py-16 sm:py-20"
          }
        >
          <div className="wrap mb-7 grid gap-x-14 gap-y-3 lg:grid-cols-[2fr_3fr] lg:items-end">
            <h2 id={`${id}-title`} className="display text-4xl sm:text-6xl">
              {title}
            </h2>
            <p className="max-w-[62ch] text-lg">{text}</p>
          </div>
          <Strip label={title} screens={screens} />
        </section>
      ))}
      <Toaster position="bottom-right" />
    </TooltipProvider>
  );
}
