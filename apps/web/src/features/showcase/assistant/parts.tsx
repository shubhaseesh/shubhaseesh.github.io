"use client";

import { Brain, Check, ChevronDown, ChevronsUpDown, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/shadcn/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/shadcn/collapsible";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/shadcn/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover";
import { cn } from "@/lib/cn";
import { shortMoney } from "../../platform/model";
import { stageMeta } from "../../platform/shared/meta";
import { usePlatform } from "../../platform/store";
import { Dot, Person, StageTag } from "../kit";
import { type ModelId, modelOf, models, type Reply } from "./engine";

/** Speed, depth, memory and price side by side, so the choice does not depend on the name. */
export function ModelPicker({
  value,
  onChange,
  label = "Model",
  className,
}: {
  value: ModelId;
  onChange: (id: ModelId) => void;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const model = modelOf(value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          aria-label={`${label}: ${model.name}`}
          className={cn("justify-between", className)}
        >
          {model.name}
          <ChevronsUpDown aria-hidden className="opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(25rem,calc(100vw-2rem))] p-0">
        <Command defaultValue={model.name}>
          <CommandInput placeholder="Find a model" />
          <CommandList>
            <CommandEmpty>No model by that name.</CommandEmpty>
            <CommandGroup>
              {models.map((item) => (
                <CommandItem
                  key={item.id}
                  value={item.name}
                  onSelect={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                  className="items-start gap-3 py-2.5"
                >
                  <Check
                    aria-hidden
                    className={cn("mt-0.5 text-foreground", item.id !== value && "opacity-0")}
                  />
                  <span className="flex-1">
                    <span className="block font-semibold">{item.name}</span>
                    <span className="block text-muted-foreground">{item.about}</span>
                    <span className="mt-1 block text-muted-foreground text-xs">
                      Remembers {item.memory},{" "}
                      {item.price ? `₹${item.price.toFixed(2)} per 1K` : "no fee"}
                    </span>
                  </span>
                  <span className="grid grid-cols-[auto_auto] items-center gap-x-2 gap-y-1 text-muted-foreground text-xs">
                    Speed <Meter value={item.speed} />
                    Depth <Meter value={item.depth} />
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

function Meter({ value }: { value: number }) {
  return (
    <span className="flex gap-0.5">
      <span className="sr-only">{value} of 5</span>
      {[1, 2, 3, 4, 5].map((step) => (
        <span
          key={step}
          aria-hidden
          className={cn("h-2.5 w-1 rounded-full", step <= value ? "bg-chart-1" : "bg-input")}
        />
      ))}
    </span>
  );
}

/** Text with **bold** in it. */
export function Rich({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*)/).map((part, index) =>
    part.startsWith("**") ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: pieces of one sentence
      <strong key={index} className="font-semibold">
        {part.replaceAll("*", "")}
      </strong>
    ) : (
      part.replace(/\*+$/, "")
    ),
  );
}

export function ToolLine({ tool }: { tool: NonNullable<Reply["tool"]> }) {
  return (
    <p className="flex items-center gap-2 text-muted-foreground">
      <Search aria-hidden className="size-3.5 shrink-0" />
      <span>
        {tool.name}: {tool.detail}
      </span>
    </p>
  );
}

export function Thinking({ text }: { text: string }) {
  return (
    <Collapsible>
      <CollapsibleTrigger className="group flex cursor-pointer items-center gap-2 rounded-md text-muted-foreground hover:text-foreground">
        <Brain aria-hidden className="size-3.5" />
        How it thought about this
        <ChevronDown
          aria-hidden
          className="size-3.5 transition-transform group-data-[state=open]:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-1.5 max-w-[60ch] border-l-2 pl-3 text-muted-foreground">
        {text}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function PeopleList({ people }: { people: NonNullable<Reply["people"]> }) {
  const contacts = usePlatform((state) => state.contacts);
  const show = usePlatform((state) => state.showContact);
  return (
    <ul className="divide-y overflow-hidden rounded-lg border">
      {people.map(({ id, why }) => {
        const contact = contacts.find((item) => item.id === id);
        if (!contact) return null;
        return (
          <li key={id}>
            <button
              type="button"
              title="Open in the CRM"
              onClick={() => {
                show(id);
                document.getElementById("crm")?.scrollIntoView();
              }}
              className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left hover:bg-accent"
            >
              <Person name={contact.name} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{contact.company}</span>
                <span className="block truncate text-muted-foreground">
                  {contact.name}, {why.toLowerCase()}
                </span>
              </span>
              <span className="@max-3xl/app:hidden">
                <StageTag stage={contact.stage} />
              </span>
              <span className="w-14 text-right font-semibold tabular-nums">
                {shortMoney(contact.value)}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function SplitBars({ split }: { split: NonNullable<Reply["split"]> }) {
  const most = Math.max(...split.map((item) => item.value), 1);
  return (
    <dl className="space-y-2 rounded-lg border p-4">
      {split.map(({ stage, count, value }) => (
        <div key={stage} className="flex items-center gap-3">
          <dt className="flex w-24 items-center gap-2">
            <Dot className={stageMeta[stage].dot} />
            {stage}
          </dt>
          <dd className="flex flex-1 items-center gap-3">
            <span className="h-2.5 flex-1">
              <span
                className={cn("block h-full rounded-full", stageMeta[stage].dot)}
                style={{ width: `${(value / most) * 100}%` }}
              />
            </span>
            <span className="w-6 text-right text-muted-foreground tabular-nums">{count}</span>
            <span className="w-14 text-right font-medium tabular-nums">{shortMoney(value)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
