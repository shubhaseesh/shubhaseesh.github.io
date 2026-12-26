"use client";

import { Check, Copy, Moon, Sun, TrendingUp } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Progress } from "@/components/shadcn/progress";
import { Slider } from "@/components/shadcn/slider";
import { Switch } from "@/components/shadcn/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/toggle-group";
import { cn } from "@/lib/cn";
import { AppFrame, Person, ScreenHeader, Scroll, Segmented } from "../kit";

/** Each colour has a pair for light and dark, and the text that is readable on top of it. */
const colours = [
  { name: "Bark", light: ["#3a1a5c", "#ffffff"], dark: ["#cdb4ff", "#26123a"] },
  { name: "Petal", light: ["#b3216b", "#ffffff"], dark: ["#f7a8c9", "#26123a"] },
  { name: "Lake", light: ["#1f5fae", "#ffffff"], dark: ["#9cc6ff", "#0d2340"] },
  { name: "Leaf", light: ["#17693f", "#ffffff"], dark: ["#8fe0b1", "#0c2a1a"] },
  { name: "Laterite", light: ["#a8401b", "#ffffff"], dark: ["#ffb597", "#3a1405"] },
] as const;

const surfaces = {
  light: {
    "--background": "#ffffff",
    "--foreground": "#26123a",
    "--card": "#ffffff",
    "--card-foreground": "#26123a",
    "--subtle": "#f8f5fa",
    "--secondary": "#f3eef6",
    "--secondary-foreground": "#26123a",
    "--muted-foreground": "#655574",
    "--accent": "#f3eef6",
    "--accent-foreground": "#26123a",
    "--border": "#e7dfec",
    "--input": "#d5c8de",
    "--field": "#f7a8c9",
    "--on-field": "#26123a",
  },
  dark: {
    "--background": "#1a0d28",
    "--foreground": "#f8eaf2",
    "--card": "#21122f",
    "--card-foreground": "#f8eaf2",
    "--subtle": "#251535",
    "--secondary": "#35214a",
    "--secondary-foreground": "#f8eaf2",
    "--muted-foreground": "#c0abcf",
    "--accent": "#382350",
    "--accent-foreground": "#f8eaf2",
    "--border": "#3d2953",
    "--input": "#573f70",
    "--field": "#5c1a45",
    "--on-field": "#ffe6f1",
  },
};

const densities = { Compact: 0.21, Regular: 0.25, Roomy: 0.29 };
type Density = keyof typeof densities;

export default function Theme() {
  const [colour, setColour] = useState(1);
  const [radius, setRadius] = useState(8);
  const [density, setDensity] = useState<Density>("Regular");
  const [mode, setMode] = useState<"light" | "dark">("light");
  const picked = colours[colour] ?? colours[0];
  const [primary, onPrimary] = picked[mode];

  const tokens: Record<string, string> = {
    "--primary": primary,
    "--primary-foreground": onPrimary,
    "--ring": primary,
    "--radius-sm": `${radius * 0.5}px`,
    "--radius-md": `${radius * 0.75}px`,
    "--radius-lg": `${radius}px`,
    "--radius-xl": `${radius * 1.5}px`,
    "--spacing": `${densities[density]}rem`,
  };

  const copy = async () => {
    const lines = Object.entries(tokens).map(([key, value]) => `  ${key}: ${value};`);
    await navigator.clipboard.writeText(`:root {\n${lines.join("\n")}\n}`);
    toast.success("Theme copied as CSS");
  };

  return (
    <AppFrame name="Component library">
      <ScreenHeader title="Theme" description="Eight variables restyle everything on the right">
        <Button variant="outline" onClick={copy}>
          <Copy aria-hidden />
          Copy CSS
        </Button>
      </ScreenHeader>
      <Scroll>
        <div className="grid min-h-full grid-cols-1 @4xl/app:grid-cols-[17rem_minmax(0,1fr)]">
          <div className="space-y-7 border-b p-5 @4xl/app:border-r @4xl/app:border-b-0">
            <fieldset>
              <legend className="mb-2.5 font-medium">Colour: {picked.name}</legend>
              <div className="flex gap-2.5">
                {colours.map((item, index) => (
                  <button
                    key={item.name}
                    type="button"
                    aria-label={item.name}
                    aria-pressed={index === colour}
                    onClick={() => setColour(index)}
                    className="grid size-9 cursor-pointer place-items-center rounded-full ring-offset-2 ring-offset-background transition hover:scale-110 aria-pressed:ring-2 aria-pressed:ring-foreground"
                    style={{ background: item.light[0], color: item.light[1] }}
                  >
                    {index === colour && <Check aria-hidden className="size-4" />}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="space-y-3">
              <div className="flex justify-between">
                <Label>Corner radius</Label>
                <span className="text-muted-foreground tabular-nums">{radius}px</span>
              </div>
              <Slider
                aria-label="Corner radius"
                max={20}
                value={[radius]}
                onValueChange={([next]) => next !== undefined && setRadius(next)}
              />
            </div>
            <fieldset>
              <legend className="mb-2.5 font-medium">Density</legend>
              <ToggleGroup
                type="single"
                variant="outline"
                value={density}
                onValueChange={(next) => next && setDensity(next as Density)}
                className="w-full"
              >
                {Object.keys(densities).map((item) => (
                  <ToggleGroupItem key={item} value={item} className="flex-1 px-2">
                    {item}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </fieldset>
            <fieldset>
              <legend className="mb-2.5 font-medium">Mode</legend>
              <ToggleGroup
                type="single"
                variant="outline"
                value={mode}
                onValueChange={(next) => next && setMode(next as "light" | "dark")}
                className="w-full"
              >
                <ToggleGroupItem value="light" className="flex-1">
                  <Sun aria-hidden />
                  Light
                </ToggleGroupItem>
                <ToggleGroupItem value="dark" className="flex-1">
                  <Moon aria-hidden />
                  Dark
                </ToggleGroupItem>
              </ToggleGroup>
            </fieldset>
          </div>
          <div
            data-theme={mode}
            style={{ ...surfaces[mode], ...tokens } as CSSProperties}
            className="bg-subtle p-4 text-foreground transition-colors @3xl/app:p-6"
          >
            <Preview />
          </div>
        </div>
      </Scroll>
    </AppFrame>
  );
}

function Preview() {
  const [plan, setPlan] = useState("Growth");
  const [done, setDone] = useState([true, true, false]);
  const [invited, setInvited] = useState<string[]>([]);
  const share = Math.round((done.filter(Boolean).length / done.length) * 100);
  return (
    <div className="grid grid-cols-1 items-start gap-4 @5xl/app:grid-cols-2">
      <Card>
        <CardHeader>
          <CardDescription>Revenue this month</CardDescription>
          <CardTitle className="text-3xl tabular-nums">₹18.4L</CardTitle>
        </CardHeader>
        <CardContent>
          <div aria-hidden className="flex h-20 items-end gap-1.5">
            {[38, 52, 44, 61, 58, 72, 66, 80, 74, 92, 85, 100].map((height, index) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: fixed bars in a fixed order
                key={index}
                className={cn("flex-1 rounded-sm bg-primary", index < 11 && "opacity-35")}
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </CardContent>
        <CardFooter>
          <Badge variant="secondary">
            <TrendingUp aria-hidden />
            12% up on last month
          </Badge>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Get your account ready</CardTitle>
          <CardDescription>{share}% complete</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={share} aria-label="Setup progress" />
          {["Connect WhatsApp", "Import contacts", "Turn on a workflow"].map((step, index) => (
            <div key={step} className="flex items-center gap-3">
              <Checkbox
                id={`theme-step-${index}`}
                checked={done[index]}
                onCheckedChange={(on) =>
                  setDone(done.map((v, i) => (i === index ? on === true : v)))
                }
              />
              <Label
                htmlFor={`theme-step-${index}`}
                className={cn(done[index] && "text-muted-foreground line-through")}
              >
                {step}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Invite the team</CardTitle>
          <CardDescription>
            {invited.length ? `Invited ${invited.join(", ")}` : "They get an email with a link."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const email = String(new FormData(form).get("email"));
              setInvited([...invited, email]);
              form.reset();
            }}
          >
            <Input name="email" type="email" required aria-label="Email" placeholder="Email" />
            <Button type="submit">Invite</Button>
          </form>
        </CardContent>
        <CardFooter className="flex-wrap gap-x-6 gap-y-3">
          <span className="-space-x-2 flex">
            {["Aditi Sharma", "Kabir Mehta", "Nisha Thomas"].map((name) => (
              <Person key={name} name={name} className="ring-2 ring-card" />
            ))}
          </span>
          <span className="flex items-center gap-2">
            <Switch id="theme-join" defaultChecked />
            <Label htmlFor="theme-join">Anyone may join</Label>
          </span>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
          <CardDescription>Change it whenever you like.</CardDescription>
        </CardHeader>
        <CardContent>
          <Segmented
            label="Plan"
            value={plan}
            options={["Starter", "Growth", "Scale"]}
            onChange={setPlan}
          />
          <p className="mt-4 font-semibold text-2xl tabular-nums">
            {{ Starter: "₹1,999", Growth: "₹5,999", Scale: "₹14,999" }[plan]}
            <span className="font-normal text-base text-muted-foreground"> a month</span>
          </p>
        </CardContent>
        <CardFooter className="gap-2">
          <Button>Choose {plan}</Button>
          <Button variant="outline">Compare</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
