"use client";

import { CircleCheck, CircleDashed, CircleStop, FastForward } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/shadcn/button";
import { cn } from "@/lib/cn";
import { dayLabel, type Run } from "../../platform/model";
import { usePlatform } from "../../platform/store";
import { AppFrame, Person, ScreenHeader, Segmented } from "../kit";

const statuses = ["All", "Running", "Finished", "Stopped"] as const;
type Status = (typeof statuses)[number];

const statusOf = (run: Run): Exclude<Status, "All"> => {
  if (run.steps.some((step) => step.status === "stopped")) return "Stopped";
  return run.steps.some((step) => step.status === "scheduled") ? "Running" : "Finished";
};

const look = {
  done: { icon: CircleCheck, text: "text-stage-won", word: "Done" },
  scheduled: { icon: CircleDashed, text: "text-muted-foreground", word: "Planned" },
  stopped: { icon: CircleStop, text: "text-destructive", word: "Skipped" },
};

export default function Runs() {
  const runs = usePlatform((state) => state.runs);
  const contacts = usePlatform((state) => state.contacts);
  const workflows = usePlatform((state) => state.workflows);
  const today = usePlatform((state) => state.today);
  const nextDay = usePlatform((state) => state.nextDay);
  const [status, setStatus] = useState<Status>("All");
  const [picked, setPicked] = useState<string | null>(null);

  const shown = runs.filter((run) => status === "All" || statusOf(run) === status);
  const run = shown.find((item) => item.id === picked) ?? shown[0];
  const nameOf = (item: Run) => contacts.find(({ id }) => id === item.contactId)?.name ?? "Someone";
  const flowOf = (item: Run) =>
    workflows.find(({ id }) => id === item.workflowId)?.name ?? "Deleted workflow";

  return (
    <AppFrame name="Workflows">
      <ScreenHeader title="Runs" description={`Day ${today + 1} in the sample business`}>
        <Button onClick={nextDay}>
          <FastForward aria-hidden />
          Skip to the next day
        </Button>
      </ScreenHeader>
      <div className="border-b px-4 py-2.5">
        <Segmented
          label="Run status"
          value={status}
          options={statuses}
          onChange={setStatus}
          className="w-fit"
        >
          {(item) => (
            <>
              {item}
              <span className="text-muted-foreground tabular-nums">
                {item === "All"
                  ? runs.length
                  : runs.filter((entry) => statusOf(entry) === item).length}
              </span>
            </>
          )}
        </Segmented>
      </div>
      {run ? (
        <div className="grid min-h-0 flex-1 grid-cols-1 content-start @3xl/app:grid-cols-2 @3xl/app:content-stretch @max-3xl/app:overflow-y-auto">
          <ul className="space-y-1 p-3 @3xl/app:overflow-y-auto @3xl/app:border-r">
            {shown.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-current={item.id === run.id || undefined}
                  onClick={() => setPicked(item.id)}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-3 text-left hover:bg-accent aria-[current]:bg-accent"
                >
                  <Person name={nameOf(item)} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{nameOf(item)}</span>
                    <span className="block truncate text-muted-foreground">{flowOf(item)}</span>
                  </span>
                  <span className="text-right">
                    <span className="block font-medium">{statusOf(item)}</span>
                    <span aria-hidden className="mt-1.5 flex justify-end gap-0.5">
                      {item.steps.map((step) => (
                        <span
                          key={step.stepId}
                          className={cn(
                            "h-1.5 w-4 rounded-full",
                            step.status === "done" && "bg-stage-won",
                            step.status === "scheduled" && "bg-input",
                            step.status === "stopped" && "bg-destructive",
                          )}
                        />
                      ))}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="p-5 @3xl/app:overflow-y-auto @3xl/app:p-6">
            <h4 className="font-semibold text-base">{flowOf(run)}</h4>
            <p className="text-muted-foreground">
              Started for {nameOf(run)} {dayLabel(run.started, today).toLowerCase()}
            </p>
            <ol className="mt-6">
              {run.steps.map((step, index) => {
                const { icon: Icon, text, word } = look[step.status];
                return (
                  <li key={step.stepId} className="relative flex gap-3 pb-6">
                    {index < run.steps.length - 1 && (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute top-6 bottom-0.5 left-[0.6rem] w-0.5 rounded-full",
                          step.status === "done" ? "bg-stage-won" : "bg-border",
                        )}
                      />
                    )}
                    <Icon aria-hidden className={cn("size-5 shrink-0", text)} />
                    <div>
                      <p
                        className={cn(
                          "font-medium",
                          step.status === "stopped" && "text-muted-foreground",
                        )}
                      >
                        {step.label}
                      </p>
                      <p className="text-muted-foreground">
                        {word}
                        {step.status !== "stopped" &&
                          `, ${dayLabel(step.day, today).toLowerCase()}`}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      ) : (
        <p className="p-10 text-center text-muted-foreground">
          No runs here. Move a deal on the pipeline to start one.
        </p>
      )}
    </AppFrame>
  );
}
