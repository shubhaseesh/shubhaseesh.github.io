import type { Dispatch } from "react";
import { Button } from "@/components/button";
import { type Action, channels, type State, stages } from "./data";
import { Select } from "./fields";

const waits = ["1 day", "2 days", "3 days", "7 days"] as const;

export function Workflow({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <ol>
          <li className="rounded-md bg-field p-4 text-on-field">
            <p className="mb-2 font-bold">When a customer moves to</p>
            <div className="text-ink">
              <Select
                label="Starting stage"
                value={state.trigger}
                options={stages}
                onChange={(stage) => dispatch({ type: "trigger", stage })}
              />
            </div>
          </li>
          {state.steps.map((step, i) => (
            <li
              key={step.id}
              className="relative mt-6 rounded-md border-2 border-ink p-4 before:absolute before:-top-6.5 before:left-8 before:h-6 before:border-ink before:border-l-2"
            >
              <div className="mb-2 flex items-center justify-between">
                <p className="font-bold">{step.kind === "wait" ? "Wait" : "Send a message on"}</p>
                <Button
                  tone="quiet"
                  aria-label={`Remove step ${i + 1}`}
                  onClick={() => dispatch({ type: "removeStep", id: step.id })}
                >
                  Remove
                </Button>
              </div>
              {step.kind === "wait" ? (
                <Select
                  label={`Wait time, step ${i + 1}`}
                  value={waits.find((wait) => Number.parseInt(wait, 10) === step.days) ?? waits[0]}
                  options={waits}
                  onChange={(wait) =>
                    dispatch({
                      type: "editStep",
                      step: { ...step, days: Number.parseInt(wait, 10) },
                    })
                  }
                />
              ) : (
                <Select
                  label={`Channel, step ${i + 1}`}
                  value={step.channel}
                  options={["Preferred", ...channels] as const}
                  onChange={(channel) => dispatch({ type: "editStep", step: { ...step, channel } })}
                />
              )}
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button tone="outline" onClick={() => dispatch({ type: "addStep", kind: "message" })}>
            Add a message
          </Button>
          <Button tone="outline" onClick={() => dispatch({ type: "addStep", kind: "wait" })}>
            Add a wait
          </Button>
        </div>
      </div>

      <div>
        <h3 className="mb-3 font-bold text-xl">Recent runs</h3>
        {state.runs.length === 0 && (
          <p>
            Nothing has run yet. Open CRM and move a customer to {state.trigger} to start this
            workflow.
          </p>
        )}
        <ul className="space-y-4">
          {state.runs.map((run) => (
            <li key={run.id} className="border-line border-t pt-3">
              <p className="font-semibold">{run.customer}</p>
              {run.events.length === 0 && <p>No messages in the workflow.</p>}
              {run.events.map((event, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: a finished run never changes
                <p key={i} className="text-muted">
                  Day {event.day}: {event.channel} message
                </p>
              ))}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
