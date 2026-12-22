"use client";

import { type KeyboardEvent, useReducer, useRef, useState } from "react";
import { Crm } from "./crm";
import { initial, reducer } from "./data";
import { Messages } from "./messages";
import { Table } from "./table";
import { Workflow } from "./workflow";

const tabs = [
  { name: "CRM", component: Crm, hint: "Drag a card, or change its stage." },
  {
    name: "Tables",
    component: Table,
    hint: "The same customers as rows. Every cell can be edited.",
  },
  { name: "Workflows", component: Workflow, hint: "Decides what is sent, and when." },
  {
    name: "Channels",
    component: Messages,
    hint: "One message, shown the way each channel sends it.",
  },
];

export function CustomerPlatform() {
  const [state, dispatch] = useReducer(reducer, initial);
  const [open, setOpen] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const tab = tabs[open] ?? tabs[0];
  const latest = state.runs[0];

  function onKeyDown(event: KeyboardEvent) {
    const last = tabs.length - 1;
    const target = {
      ArrowRight: open === last ? 0 : open + 1,
      ArrowLeft: open === 0 ? last : open - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setOpen(target);
    list.current?.querySelectorAll("button")[target]?.focus();
  }

  if (!tab) return null;
  const Panel = tab.component;

  return (
    <div className="rounded-md border-2 border-ink">
      <div
        ref={list}
        role="tablist"
        aria-label="Parts of the platform"
        className="flex flex-wrap bg-ink text-ground"
      >
        {tabs.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            role="tab"
            id={`tab-${name}`}
            aria-selected={i === open}
            aria-controls="platform-panel"
            tabIndex={i === open ? 0 : -1}
            onClick={() => setOpen(i)}
            onKeyDown={onKeyDown}
            className="min-h-12 cursor-pointer px-5 font-semibold -outline-offset-4 aria-selected:bg-field aria-selected:text-on-field"
          >
            {name}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="platform-panel"
        aria-labelledby={`tab-${tab.name}`}
        className="p-4 sm:p-6"
      >
        <p className="mb-5 text-lg">{tab.hint}</p>
        <Panel state={state} dispatch={dispatch} />
      </div>
      <p role="status" className="border-line border-t px-4 py-3 text-muted sm:px-6">
        {latest
          ? `Workflow started for ${latest.customer}. Messages planned: ${latest.events.length}.`
          : `Moving a customer to ${state.trigger} starts the workflow.`}
      </p>
    </div>
  );
}
