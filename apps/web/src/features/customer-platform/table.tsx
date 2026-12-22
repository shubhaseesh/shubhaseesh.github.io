import type { Dispatch } from "react";
import { Button } from "@/components/button";
import { type Action, channels, type State, stages } from "./data";
import { Select } from "./fields";

export function Table({ state, dispatch }: { state: State; dispatch: Dispatch<Action> }) {
  return (
    <>
      <section
        aria-label="Customers, scrollable"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: lets keyboards scroll the table
        tabIndex={0}
        className="overflow-x-auto"
      >
        <table className="w-full min-w-[42rem] text-left">
          <thead>
            <tr className="*:p-2">
              <th scope="col">Name</th>
              <th scope="col">City</th>
              <th scope="col">Stage</th>
              <th scope="col">Preferred channel</th>
            </tr>
          </thead>
          <tbody>
            {state.customers.map((customer) => {
              const edit = (change: Partial<typeof customer>) =>
                dispatch({ type: "edit", id: customer.id, change });
              return (
                <tr key={customer.id} className="*:border-line *:border-t *:p-2">
                  <td>
                    <input
                      className="field w-full"
                      aria-label={`Name, row ${customer.id}`}
                      value={customer.name}
                      onChange={(event) => edit({ name: event.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="field w-full"
                      aria-label={`City for ${customer.name}`}
                      value={customer.city}
                      onChange={(event) => edit({ city: event.target.value })}
                    />
                  </td>
                  <td>
                    <Select
                      label={`Stage for ${customer.name}`}
                      value={customer.stage}
                      options={stages}
                      onChange={(stage) => edit({ stage })}
                    />
                  </td>
                  <td>
                    <Select
                      label={`Channel for ${customer.name}`}
                      value={customer.channel}
                      options={channels}
                      onChange={(channel) => edit({ channel })}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <div className="mt-4">
        <Button tone="outline" onClick={() => dispatch({ type: "addCustomer" })}>
          Add a customer
        </Button>
      </div>
    </>
  );
}
