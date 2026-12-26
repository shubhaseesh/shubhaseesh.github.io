"use client";

import { Check, Copy, Heart, Mail, Plus, Star } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { Progress } from "@/components/shadcn/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Slider } from "@/components/shadcn/slider";
import { Spinner } from "@/components/shadcn/spinner";
import { Switch } from "@/components/shadcn/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/toggle-group";
import { cn } from "@/lib/cn";
import { AppFrame, Person, ScreenHeader, Scroll } from "../kit";

type Value = string | number | boolean;
type Props = Record<string, Value>;
type Control =
  | { name: string; kind: "choice"; options: string[]; initial: string }
  | { name: string; kind: "text"; initial: string }
  | { name: string; kind: "switch"; initial: boolean }
  | { name: string; kind: "range"; min: number; max: number; initial: number };

type Entry = {
  name: string;
  about: string;
  controls: Control[];
  render: (props: Props) => ReactNode;
  code: (props: Props) => string;
};

const icons = { None: null, Plus, Mail, Heart };
type IconName = keyof typeof icons;

/** Writes only the props that differ from the default, the way a person would. */
const attributes = (props: Props, defaults: Props) =>
  Object.entries(props)
    .filter(([key, value]) => value !== defaults[key])
    .map(([key, value]) =>
      value === true
        ? ` ${key}`
        : typeof value === "string"
          ? ` ${key}="${value}"`
          : ` ${key}={${value}}`,
    )
    .join("");

const entries: Entry[] = [
  {
    name: "Button",
    about: "Starts an action. One solid button per view; the rest stay quieter.",
    controls: [
      {
        name: "variant",
        kind: "choice",
        options: ["default", "secondary", "outline", "ghost", "destructive"],
        initial: "default",
      },
      { name: "size", kind: "choice", options: ["sm", "default", "lg"], initial: "lg" },
      { name: "label", kind: "text", initial: "Save changes" },
      { name: "icon", kind: "choice", options: Object.keys(icons), initial: "None" },
      { name: "loading", kind: "switch", initial: false },
      { name: "disabled", kind: "switch", initial: false },
    ],
    render: ({ variant, size, label, icon, loading, disabled }) => {
      const Icon = icons[icon as IconName];
      return (
        <Button
          variant={variant as "default"}
          size={size as "default"}
          disabled={Boolean(disabled || loading)}
        >
          {loading ? <Spinner /> : Icon && <Icon aria-hidden />}
          {label}
        </Button>
      );
    },
    code: ({ variant, size, label, icon, loading, disabled }) => {
      const props = attributes(
        { variant: variant as Value, size: size as Value, disabled: Boolean(disabled || loading) },
        { variant: "default", size: "default", disabled: false },
      );
      const inner = loading ? "\n  <Spinner />" : icon !== "None" ? `\n  <${icon} />` : "";
      return inner
        ? `<Button${props}>${inner}\n  ${label}\n</Button>`
        : `<Button${props}>${label}</Button>`;
    },
  },
  {
    name: "Badge",
    about: "A short status beside something else. Never the only sign of a problem.",
    controls: [
      {
        name: "variant",
        kind: "choice",
        options: ["default", "secondary", "outline", "destructive"],
        initial: "secondary",
      },
      { name: "label", kind: "text", initial: "Hot lead" },
      { name: "dot", kind: "switch", initial: true },
    ],
    render: ({ variant, label, dot }) => (
      <Badge variant={variant as "default"} className="px-3 py-1 text-sm">
        {dot && <span className="size-2 rounded-full bg-stage-proposal" />}
        {label}
      </Badge>
    ),
    code: ({ variant, label, dot }) =>
      `<Badge${attributes({ variant: variant as Value }, { variant: "default" })}>${dot ? "\n  <Dot />\n  " : ""}${label}${dot ? "\n" : ""}</Badge>`,
  },
  {
    name: "Input",
    about: "One line of text. The label stays visible while you type.",
    controls: [
      { name: "label", kind: "text", initial: "Work email" },
      { name: "placeholder", kind: "text", initial: "you@company.com" },
      { name: "invalid", kind: "switch", initial: false },
      { name: "disabled", kind: "switch", initial: false },
    ],
    render: ({ label, placeholder, invalid, disabled }) => (
      <div className="w-72 space-y-1.5">
        <Label htmlFor="playground-input">{label}</Label>
        <Input
          id="playground-input"
          placeholder={String(placeholder)}
          aria-invalid={Boolean(invalid)}
          disabled={Boolean(disabled)}
        />
        {invalid && <p className="text-destructive">Enter an address like name@company.com.</p>}
      </div>
    ),
    code: ({ label, placeholder, invalid, disabled }) =>
      `<Label htmlFor="field">${label}</Label>\n<Input id="field" placeholder="${placeholder}"${invalid ? " aria-invalid" : ""}${disabled ? " disabled" : ""} />`,
  },
  {
    name: "Switch",
    about: "Turns a setting on straight away. If it needs a Save button, use a checkbox.",
    controls: [
      { name: "label", kind: "text", initial: "Send read receipts" },
      { name: "checked", kind: "switch", initial: true },
      { name: "disabled", kind: "switch", initial: false },
    ],
    render: ({ label, checked, disabled }) => (
      <div className="flex items-center gap-3">
        <Switch
          key={String(checked)}
          id="playground-switch"
          defaultChecked={Boolean(checked)}
          disabled={Boolean(disabled)}
        />
        <Label htmlFor="playground-switch">{label}</Label>
      </div>
    ),
    code: ({ label, checked, disabled }) =>
      `<Switch id="setting"${checked ? " defaultChecked" : ""}${disabled ? " disabled" : ""} />\n<Label htmlFor="setting">${label}</Label>`,
  },
  {
    name: "Slider",
    about: "For a rough amount, where the exact number matters less than the feel.",
    controls: [
      { name: "max", kind: "range", min: 10, max: 200, initial: 100 },
      { name: "step", kind: "range", min: 1, max: 25, initial: 5 },
      { name: "range", kind: "switch", initial: false },
    ],
    render: ({ max, step, range }) => (
      <Slider
        key={`${max}-${range}`}
        aria-label="Sample amount"
        className="w-72"
        max={Number(max)}
        step={Number(step)}
        defaultValue={range ? [Number(max) * 0.25, Number(max) * 0.7] : [Number(max) * 0.4]}
      />
    ),
    code: ({ max, step, range }) =>
      `<Slider\n  max={${max}}\n  step={${step}}\n  defaultValue={${range ? `[${Number(max) * 0.25}, ${Math.round(Number(max) * 0.7)}]` : `[${Number(max) * 0.4}]`}}\n/>`,
  },
  {
    name: "Progress",
    about: "How far along something is, when you really know. Otherwise use a spinner.",
    controls: [{ name: "value", kind: "range", min: 0, max: 100, initial: 62 }],
    render: ({ value }) => (
      <div className="w-72 space-y-2">
        <div className="flex justify-between">
          <span>Importing contacts</span>
          <span className="tabular-nums">{value}%</span>
        </div>
        <Progress value={Number(value)} aria-label="Importing contacts" />
      </div>
    ),
    code: ({ value }) => `<Progress value={${value}} aria-label="Importing contacts" />`,
  },
  {
    name: "Person",
    about: "Initials on a colour picked from the name, so one person always looks the same.",
    controls: [
      { name: "name", kind: "text", initial: "Meera Nair" },
      { name: "size", kind: "choice", options: ["sm", "default", "lg"], initial: "lg" },
      { name: "rated", kind: "switch", initial: false },
    ],
    render: ({ name, size, rated }) => (
      <div className="flex items-center gap-3">
        <Person name={String(name) || "?"} size={size as "default"} />
        <span className="font-medium">{name}</span>
        {rated && <Star aria-label="Starred" className="size-4 fill-chart-4 text-chart-4" />}
      </div>
    ),
    code: ({ name, size }) =>
      `<Person name="${name}"${attributes({ size: size as Value }, { size: "default" })} />`,
  },
];

const defaultsOf = (entry: Entry): Props =>
  Object.fromEntries(entry.controls.map((control) => [control.name, control.initial]));

export default function Playground() {
  const [name, setName] = useState("Button");
  const [changes, setChanges] = useState<Record<string, Props>>({});
  const [copied, setCopied] = useState(false);
  const entry = entries.find((item) => item.name === name) ?? (entries[0] as Entry);
  const props = { ...defaultsOf(entry), ...changes[name] };
  const code = entry.code(props);
  const set = (key: string, value: Value) =>
    setChanges({ ...changes, [name]: { ...changes[name], [key]: value } });

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <AppFrame name="Component library">
      <ScreenHeader title={entry.name} description={entry.about}>
        <Button
          variant="ghost"
          disabled={!changes[name]}
          onClick={() => setChanges({ ...changes, [name]: {} })}
        >
          Reset props
        </Button>
      </ScreenHeader>

      <div className="border-b p-2">
        <ToggleGroup
          type="single"
          value={name}
          onValueChange={(next) => next && setName(next)}
          aria-label="Component"
          spacing={1}
          className="max-w-full justify-start overflow-x-auto"
        >
          {entries.map((item) => (
            <ToggleGroupItem key={item.name} value={item.name} className="px-3">
              {item.name}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <Scroll>
        <div className="grid min-h-full grid-cols-1 @4xl/app:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="flex min-w-0 flex-col">
            <div className="grid min-h-56 flex-1 place-items-center bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-[size:18px_18px] p-6">
              <div className="rounded-xl border bg-background p-10 shadow-sm">
                {entry.render(props)}
              </div>
            </div>
            <div className="relative border-t bg-rail text-on-rail">
              <pre
                // biome-ignore lint/a11y/noNoninteractiveTabindex: long code scrolls, so it must be reachable by keyboard
                tabIndex={0}
                className="min-h-36 overflow-x-auto p-5 font-mono @3xl/app:pr-28 @max-3xl/app:pt-14 leading-relaxed"
              >
                <code>
                  <Highlighted code={code} />
                </code>
              </pre>
              <Button
                size="sm"
                variant="ghost"
                onClick={copy}
                className="absolute top-3 right-3 bg-on-rail/10 hover:bg-on-rail/20 hover:text-on-rail dark:hover:bg-on-rail/20"
              >
                {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
          <form
            aria-label={`${entry.name} props`}
            className="space-y-5 p-5 @max-4xl/app:border-t @4xl/app:border-l"
            onSubmit={(event) => event.preventDefault()}
          >
            {entry.controls.map((control) => (
              <PropControl
                key={`${name}-${control.name}`}
                control={control}
                value={props[control.name] ?? control.initial}
                onChange={(value) => set(control.name, value)}
              />
            ))}
          </form>
        </div>
      </Scroll>
    </AppFrame>
  );
}

function PropControl({
  control,
  value,
  onChange,
}: {
  control: Control;
  value: Value;
  onChange: (value: Value) => void;
}) {
  const id = `prop-${control.name}`;
  if (control.kind === "switch") {
    return (
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{control.name}</Label>
        <Switch id={id} checked={Boolean(value)} onCheckedChange={onChange} />
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <Label htmlFor={id}>{control.name}</Label>
        {control.kind === "range" && (
          <span className="text-muted-foreground tabular-nums">{value}</span>
        )}
      </div>
      {control.kind === "text" && (
        <Input id={id} value={String(value)} onChange={(event) => onChange(event.target.value)} />
      )}
      {control.kind === "range" && (
        <Slider
          aria-label={control.name}
          min={control.min}
          max={control.max}
          value={[Number(value)]}
          onValueChange={([next]) => next !== undefined && onChange(next)}
        />
      )}
      {control.kind === "choice" && (
        <Select value={String(value)} onValueChange={onChange}>
          <SelectTrigger id={id} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {control.options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}

/** Just enough colouring for short JSX: tag names, attribute names and strings. */
export function Highlighted({ code }: { code: string }) {
  const parts = code.split(/(<\/?[A-Z]\w*|"[^"]*"|\b\w+(?==))/g);
  return parts.map((part, index) => (
    <span
      // biome-ignore lint/suspicious/noArrayIndexKey: the pieces have no identity of their own
      key={index}
      className={cn(
        /^<\/?[A-Z]/.test(part) && "text-[#f7a8c9]",
        part.startsWith('"') && "text-[#f3c66b]",
        /^\w+$/.test(part) && code.includes(`${part}=`) && "text-[#b99cff]",
      )}
    >
      {part}
    </span>
  ));
}
