import { type Dispatch, useState } from "react";
import { type Action, type Stage, type State, stages } from "./data";
import { Select } from "./fields";

export function Crm({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) {
  const [over, setOver] = useState<Stage | null>(null);

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stages.map((stage) => {
        const cards = state.customers.filter((customer) => customer.stage === stage);
        return (
          <section
            key={stage}
            aria-label={stage}
            className={`min-h-48 rounded-md p-3 outline-dashed outline-3 ${over === stage ? "bg-field text-on-field outline-current" : "bg-haze outline-transparent"}`}
            onDragOver={(event) => {
              event.preventDefault();
              setOver(stage);
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(event) => {
              event.preventDefault();
              setOver(null);
              const id = Number(event.dataTransfer.getData("text/plain"));
              dispatch({ type: "edit", id, change: { stage } });
            }}
          >
            <h3 className="mb-3 flex justify-between font-bold">
              {stage} <span>{cards.length}</span>
            </h3>
            <ul className="space-y-3">
              {cards.map((customer) => (
                <li
                  key={customer.id}
                  draggable
                  onDragStart={(event) =>
                    event.dataTransfer.setData("text/plain", String(customer.id))
                  }
                  className="cursor-grab rounded-md border border-line bg-ground p-3 text-ink"
                >
                  <p className="font-semibold">{customer.name}</p>
                  <p className="mb-2 text-muted">
                    {customer.city || "No city yet"}, prefers {customer.channel}
                  </p>
                  <Select
                    label={`Stage for ${customer.name}`}
                    value={customer.stage}
                    options={stages}
                    onChange={(next) =>
                      dispatch({ type: "edit", id: customer.id, change: { stage: next } })
                    }
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
