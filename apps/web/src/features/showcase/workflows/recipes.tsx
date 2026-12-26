"use client";

import { ArrowRight, Clock, MessageSquareText, Split } from "lucide-react";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/shadcn/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/shadcn/toggle-group";
import type { Stage, Step } from "../../platform/model";
import { usePlatform } from "../../platform/store";
import { AppFrame, ScreenHeader, Scroll, StageTag } from "../kit";
import { useStrip } from "../strip";
import { useOpenWorkflow } from "./open";

type Draft = Step extends infer S ? (S extends Step ? Omit<S, "id"> : never) : never;
type Recipe = { name: string; about: string; goal: string; trigger: Stage; steps: Draft[] };

const send = (
  templateId: string,
  channel: "Preferred" | "Email" | "SMS" | "WhatsApp" | "RCS" = "Preferred",
): Draft => ({
  kind: "message",
  channel,
  templateId,
});
const wait = (days: number): Draft => ({ kind: "wait", days });

const recipes: Recipe[] = [
  {
    name: "Three gentle nudges",
    about: "For a proposal that has gone quiet. Each message moves to a more direct channel.",
    goal: "Close",
    trigger: "Proposal",
    steps: [
      wait(2),
      send("t2", "Email"),
      wait(3),
      send("t2", "WhatsApp"),
      wait(4),
      send("t5", "SMS"),
    ],
  },
  {
    name: "White-glove start",
    about: "Only for large deals: a welcome the same day and a check-in after a week.",
    goal: "Onboard",
    trigger: "Won",
    steps: [
      { kind: "check", rule: { field: "value", min: 200_000 } },
      send("t3"),
      wait(7),
      send("t6", "Email"),
    ],
  },
  {
    name: "Speak to hot leads first",
    about: "Skips everyone else, so the team’s first hour goes to people ready to talk.",
    goal: "Qualify",
    trigger: "New",
    steps: [
      { kind: "check", rule: { field: "tag", tag: "Hot lead" } },
      send("t1"),
      wait(1),
      send("t5"),
    ],
  },
  {
    name: "Come back in spring",
    about: "Leaves lost deals alone for a month, then says what has changed.",
    goal: "Win back",
    trigger: "Lost",
    steps: [wait(30), send("t4", "Email"), wait(14), send("t4", "WhatsApp")],
  },
  {
    name: "Never miss the call",
    about: "Confirms the first call with a reminder that works on any phone.",
    goal: "Qualify",
    trigger: "Qualified",
    steps: [send("t1", "WhatsApp"), wait(1), send("t5", "SMS")],
  },
  {
    name: "VIP thank you",
    about: "A personal note for VIP customers once they have settled in.",
    goal: "Onboard",
    trigger: "Won",
    steps: [
      { kind: "check", rule: { field: "tag", tag: "VIP" } },
      wait(10),
      send("t6", "WhatsApp"),
    ],
  },
];
const goals = ["All", "Qualify", "Close", "Onboard", "Win back"];
const icons = { message: MessageSquareText, wait: Clock, check: Split };

const short = (step: Draft) => {
  if (step.kind === "wait") return `${step.days}d`;
  if (step.kind === "check") return "Check";
  return step.channel === "Preferred" ? "Message" : step.channel;
};

export default function Recipes() {
  const [goal, setGoal] = useState("All");
  const { go } = useStrip();
  const open = useOpenWorkflow((state) => state.open);

  const use = (recipe: Recipe) => {
    const id = crypto.randomUUID();
    usePlatform.setState((state) => ({
      workflows: [
        ...state.workflows,
        {
          id,
          name: recipe.name,
          enabled: true,
          trigger: recipe.trigger,
          steps: recipe.steps.map((step, index) => ({ ...step, id: `${id}-${index}` }) as Step),
        },
      ],
    }));
    open(id);
    toast.success(`${recipe.name} is on`, { description: "Change any step in the builder." });
    go("builder");
  };

  return (
    <AppFrame name="Workflows">
      <ScreenHeader title="Recipes" description="Start from one that already works">
        <ToggleGroup
          type="single"
          spacing={1}
          value={goal}
          onValueChange={(next) => next && setGoal(next)}
          aria-label="Goal"
          className="max-w-full overflow-x-auto"
        >
          {goals.map((item) => (
            <ToggleGroupItem key={item} value={item} className="px-3">
              {item}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </ScreenHeader>
      <Scroll>
        <ul className="divide-y">
          {recipes
            .filter((recipe) => goal === "All" || recipe.goal === goal)
            .map((recipe) => (
              <li
                key={recipe.name}
                className="grid items-center gap-x-6 gap-y-3 p-5 transition-colors hover:bg-subtle @4xl/app:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]"
              >
                <div>
                  <h4 className="font-semibold text-base">{recipe.name}</h4>
                  <p className="text-muted-foreground">{recipe.about}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <StageTag stage={recipe.trigger} />
                  {recipe.steps.map((step, index) => {
                    const Icon = icons[step.kind];
                    return (
                      // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list of steps
                      <Fragment key={index}>
                        <ArrowRight aria-hidden className="size-3 text-muted-foreground" />
                        <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-secondary px-2 text-xs">
                          <Icon aria-hidden className="size-3.5" />
                          {short(step)}
                        </span>
                      </Fragment>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  aria-label={`Use recipe: ${recipe.name}`}
                  onClick={() => use(recipe)}
                  className="justify-self-start"
                >
                  Use recipe
                </Button>
              </li>
            ))}
        </ul>
      </Scroll>
    </AppFrame>
  );
}
