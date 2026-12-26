"use client";

import { CalendarCheck, Headset, IndianRupee, RotateCcw } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Slider } from "@/components/shadcn/slider";
import { Switch } from "@/components/shadcn/switch";
import { Textarea } from "@/components/shadcn/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/toggle-group";
import { cn } from "@/lib/cn";
import { AppFrame, Petal, ScreenHeader } from "../kit";
import type { ModelId } from "./engine";
import { modelOf } from "./engine";
import { ModelPicker } from "./parts";

const tones = ["Warm", "Plain", "Formal"] as const;
type Tone = (typeof tones)[number];

const tools = {
  prices: { label: "Share prices", text: "Quotes from the price list", icon: IndianRupee },
  bookings: {
    label: "Book calls",
    text: "Offers free times from the calendar",
    icon: CalendarCheck,
  },
  handoff: {
    label: "Hand over to a person",
    text: "Passes the chat on with a summary",
    icon: Headset,
  },
};
type Tool = keyof typeof tools;

type Settings = {
  name: string;
  tone: Tone;
  model: ModelId;
  sure: number;
  instructions: string;
  tools: Record<Tool, boolean>;
};

const initial: Settings = {
  name: "Mira",
  tone: "Warm",
  model: "core",
  sure: 70,
  instructions: "Never promise a discount. If someone is upset, say sorry once and offer a person.",
  tools: { prices: true, bookings: true, handoff: true },
};

const questions = [
  { text: "What does it cost for 5 people?", tool: "prices", sure: 92 },
  { text: "Can I see a demo tomorrow?", tool: "bookings", sure: 88 },
  { text: "This is the third time I am asking!", tool: "handoff", sure: 81 },
  { text: "Does it work with my old billing machine?", tool: null, sure: 46 },
] as const;
type Question = (typeof questions)[number];

const wrap = (tone: Tone, text: string) =>
  tone === "Warm"
    ? `${text} 🙂`
    : tone === "Formal"
      ? `Thank you for writing to us. ${text}`
      : text;

/** Writes the agent's reply from its settings, so every control on the left has a visible effect. */
function respond(question: Question, { tone, tools: can, sure, name }: Settings) {
  if (question.sure < sure) {
    return can.handoff
      ? {
          text: wrap(
            tone,
            "I am not sure about that, so I have asked a colleague to join this chat.",
          ),
          why: `${question.sure}% sure, below your limit of ${sure}%. Handed over.`,
        }
      : {
          text: wrap(tone, "I am not sure about that, and I do not want to guess."),
          why: `${question.sure}% sure, below your limit. Handing over is switched off.`,
        };
  }
  const reply = {
    prices: can.prices
      ? "For 5 people it is ₹1,999 a month, and you can stop at any time."
      : "Prices depend on what you need. Which channels do you want to use?",
    bookings: can.bookings
      ? "Yes! I have 11:00 am and 4:30 pm free tomorrow. Which one suits you?"
      : "I would love to show you. Please leave your number and we will call to fix a time.",
    handoff: can.handoff
      ? "I am sorry about that. Kabir is joining now, and he can see what you wrote before."
      : "I am sorry about that. Tell me what went wrong and I will do my best.",
    other: "It works with any billing machine that can export a CSV file.",
  }[question.tool ?? "other"];
  const used = question.tool && can[question.tool] ? tools[question.tool].label : null;
  return {
    text: wrap(tone, reply),
    why: `${name || "The agent"} was ${question.sure}% sure. ${used ? `Used: ${used.toLowerCase()}.` : "Used no tools."}`,
  };
}

export default function Agent() {
  const [settings, setSettings] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [asked, setAsked] = useState<Question[]>([questions[0]]);
  const box = useRef<HTMLDivElement>(null);
  const changed = JSON.stringify(settings) !== JSON.stringify(saved);
  const set = (patch: Partial<Settings>) => setSettings({ ...settings, ...patch });

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll when a question is added
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" });
  }, [asked.length]);

  return (
    <AppFrame name="AI chat">
      <ScreenHeader title="Agent setup" description="Answers customers when the team is away">
        <Button variant="ghost" disabled={!changed} onClick={() => setSettings(saved)}>
          Undo changes
        </Button>
        <Button
          disabled={!changed}
          onClick={() => {
            setSaved(settings);
            toast.success(`${settings.name || "The agent"} is live with the new settings`);
          }}
        >
          Publish
        </Button>
      </ScreenHeader>
      <div className="grid min-h-0 flex-1 grid-cols-1 @4xl/app:grid-cols-[minmax(0,1fr)_23rem] @max-4xl/app:overflow-y-auto">
        <div className="space-y-6 p-5 @4xl/app:overflow-y-auto @4xl/app:p-6">
          <div className="grid gap-5 @2xl/app:grid-cols-2">
            <Block label="Name" id="agent-name">
              <Input
                id="agent-name"
                value={settings.name}
                onChange={(event) => set({ name: event.target.value })}
              />
            </Block>
            <div className="space-y-2">
              <p className="font-medium">Model</p>
              <ModelPicker
                value={settings.model}
                onChange={(model) => set({ model })}
                className="w-full"
              />
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-medium">Tone</p>
            <ToggleGroup
              type="single"
              variant="outline"
              aria-label="Tone"
              value={settings.tone}
              onValueChange={(tone) => tone && set({ tone: tone as Tone })}
            >
              {tones.map((tone) => (
                <ToggleGroupItem key={tone} value={tone} className="px-5">
                  {tone}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <Block label="Instructions" id="agent-instructions">
            <Textarea
              id="agent-instructions"
              value={settings.instructions}
              onChange={(event) => set({ instructions: event.target.value })}
            />
          </Block>
          <fieldset>
            <legend className="mb-1 font-medium">What it may do</legend>
            <div className="divide-y">
              {(Object.keys(tools) as Tool[]).map((key) => {
                const { label, text, icon: Icon } = tools[key];
                return (
                  <div key={key} className="flex items-center gap-3 py-3">
                    <Icon aria-hidden className="size-5 text-muted-foreground" />
                    <Label htmlFor={`tool-${key}`} className="flex-1 flex-col items-start gap-0.5">
                      {label}
                      <span className="font-normal text-muted-foreground">{text}</span>
                    </Label>
                    <Switch
                      id={`tool-${key}`}
                      checked={settings.tools[key]}
                      onCheckedChange={(on) => set({ tools: { ...settings.tools, [key]: on } })}
                    />
                  </div>
                );
              })}
            </div>
          </fieldset>
          <div className="space-y-3.5">
            <div className="flex justify-between">
              <p className="font-medium">Answer only when at least this sure</p>
              <span className="tabular-nums">{settings.sure}%</span>
            </div>
            <Slider
              aria-label="Lowest certainty to answer"
              min={30}
              max={95}
              step={5}
              value={[settings.sure]}
              onValueChange={([sure]) => sure !== undefined && set({ sure })}
            />
          </div>
        </div>

        <section
          aria-label="Preview"
          className="flex min-h-96 flex-col bg-subtle @4xl/app:min-h-0 @4xl/app:border-l"
        >
          <div className="flex items-center gap-3 border-b bg-background px-4 py-3">
            <Petal />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{settings.name || "No name yet"}</p>
              <p className="text-muted-foreground text-xs">
                Preview on {modelOf(settings.model).name}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Start the preview again"
              onClick={() => setAsked([])}
            >
              <RotateCcw aria-hidden />
            </Button>
          </div>
          <div ref={box} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {asked.length === 0 && (
              <p className="py-10 text-center text-muted-foreground">
                Ask something as a customer.
              </p>
            )}
            {asked.map((question) => {
              const { text, why } = respond(question, settings);
              return (
                <div key={question.text} className="space-y-2">
                  <Bubble ours>{question.text}</Bubble>
                  <Bubble>{text}</Bubble>
                  <p className="pl-1 text-muted-foreground text-xs">{why}</p>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-1.5 border-t bg-background p-3">
            {questions
              .filter((question) => !asked.includes(question))
              .map((question) => (
                <Button
                  key={question.text}
                  variant="outline"
                  size="sm"
                  className="h-auto whitespace-normal rounded-2xl py-1.5 text-left"
                  onClick={() => setAsked([...asked, question])}
                >
                  {question.text}
                </Button>
              ))}
            {asked.length === questions.length && (
              <p className="text-muted-foreground">
                That is every sample question. Change a setting to see the answers change.
              </p>
            )}
          </div>
        </section>
      </div>
    </AppFrame>
  );
}

function Block({ label, id, children }: { label: string; id: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function Bubble({ ours, children }: { ours?: boolean; children: ReactNode }) {
  return (
    <p
      className={cn(
        "w-fit max-w-[85%] rounded-2xl px-3.5 py-2",
        ours
          ? "ml-auto rounded-br-md bg-primary text-primary-foreground"
          : "rounded-bl-md border bg-card",
      )}
    >
      {children}
    </p>
  );
}
