"use client";

import { useDeferredValue, useMemo, useRef, useState } from "react";
import { makeEntries, type Query, runQuery, type SortKey } from "./data";
import { useWindow } from "./use-window";

const total = 50_000;
const rowHeight = 44;
const format = (n: number) => n.toLocaleString("en-US");

const columns: { key: SortKey; label: string; className: string }[] = [
  { key: "id", label: "Time", className: "w-28" },
  { key: "path", label: "Request", className: "" },
  { key: "status", label: "Status", className: "w-24" },
  { key: "ms", label: "Took", className: "w-24" },
];

const start: Query = { text: "", status: "all", sort: "id", descending: false };

export function RequestLog() {
  const box = useRef<HTMLElement>(null);
  const [entries] = useState(() => makeEntries(total));
  const [query, setQuery] = useState(start);
  // Typing stays instant; the table catches up a moment later.
  const deferred = useDeferredValue(query);
  const rows = useMemo(() => runQuery(entries, deferred), [entries, deferred]);
  const view = useWindow(box, rows.length, rowHeight);

  function change(next: Partial<Query>) {
    setQuery({ ...query, ...next });
    if (box.current) box.current.scrollTop = 0;
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-4">
        <label className="grow">
          <span className="mb-1 block font-semibold">Search requests</span>
          <input
            type="search"
            className="field w-full"
            placeholder="Try orders/12"
            value={query.text}
            onChange={(event) => change({ text: event.target.value })}
          />
        </label>
        <label>
          <span className="mb-1 block font-semibold">Status</span>
          <select
            className="field"
            value={query.status}
            onChange={(event) => change({ status: event.target.value })}
          >
            <option value="all">All</option>
            <option value="2">Success (2xx)</option>
            <option value="3">Not modified (3xx)</option>
            <option value="4">Not found (4xx)</option>
            <option value="5">Server error (5xx)</option>
          </select>
        </label>
      </div>

      <p className="mb-3 flex flex-wrap justify-between gap-x-6 text-muted">
        <span role="status">
          {format(rows.length)} of {format(total)} requests match
        </span>
        <span data-testid="drawn">{view.end - view.start} rows on the page right now</span>
      </p>

      <section
        ref={box}
        aria-label="Requests, scrollable"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: lets keyboards scroll the table
        tabIndex={0}
        className="h-[35rem] max-h-[75vh] overflow-auto rounded-md border-2 border-ink bg-ground"
      >
        <table
          className="w-full min-w-[34rem] table-fixed border-separate border-spacing-0 text-left tabular-nums"
          aria-rowcount={rows.length + 1}
        >
          <thead>
            <tr aria-rowindex={1}>
              {columns.map((column) => {
                const active = query.sort === column.key;
                const arrow = query.descending ? "↓" : "↑";
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? (query.descending ? "descending" : "ascending") : undefined}
                    className={`sticky top-0 bg-ink text-ground ${column.className}`}
                  >
                    <button
                      type="button"
                      className="min-h-11 w-full cursor-pointer px-4 text-left font-semibold -outline-offset-4 outline-ground"
                      onClick={() =>
                        change({ sort: column.key, descending: active && !query.descending })
                      }
                    >
                      {column.label} <span aria-hidden="true">{active ? arrow : ""}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {view.before > 0 && <Spacer height={view.before} />}
            {rows.slice(view.start, view.end).map((row, i) => (
              <tr
                key={row.id}
                aria-rowindex={view.start + i + 2}
                className="*:h-11 *:truncate *:border-line *:border-b *:px-4"
              >
                <td>{row.time}</td>
                <td title={row.path}>
                  <span className="text-muted">{row.method}</span> {row.path}
                </td>
                <td className={row.status >= 400 ? "font-bold text-alert" : ""}>{row.status}</td>
                <td>{format(row.ms)} ms</td>
              </tr>
            ))}
            {view.after > 0 && <Spacer height={view.after} />}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="p-8 text-lg">
            No requests match. Clear the search or choose a different status.
          </p>
        )}
      </section>
    </div>
  );
}

function Spacer({ height }: { height: number }) {
  return (
    <tr>
      <td colSpan={columns.length} style={{ height, padding: 0 }} />
    </tr>
  );
}
