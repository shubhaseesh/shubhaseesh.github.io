import { ArrowRight } from "lucide-react";

const parts = [
  {
    title: "Screens that change records",
    items: ["Pipeline", "Contacts", "Contact record", "Import", "Assistant, once you confirm"],
  },
  {
    title: "One store, in your browser",
    items: [
      "Saves the change",
      "Closes a deal: stops its workflows",
      "New stage: starts the workflows that listen to it",
      "Plans their messages",
    ],
  },
  {
    title: "Screens that show the result",
    items: ["Runs", "Inbox", "Assistant’s answers", "Every CRM screen"],
  },
];

/** How one change travels through the demo, as a row on wide screens and a column on phones. */
export function DataFlow() {
  return (
    <ol className="demo !pl-0 grid list-none gap-10 lg:grid-cols-3">
      {parts.map((part, index) => (
        <li key={part.title} className="relative rounded-xl border-2 border-line p-5">
          <strong>{part.title}</strong>
          <ul className="!pl-0 mt-3 list-none space-y-1.5">
            {part.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {index < parts.length - 1 && (
            <ArrowRight
              aria-hidden
              className="absolute -bottom-8 left-1/2 size-6 -translate-x-1/2 rotate-90 lg:top-1/2 lg:-right-8 lg:bottom-auto lg:left-auto lg:translate-x-0 lg:-translate-y-1/2 lg:rotate-0"
            />
          )}
        </li>
      ))}
    </ol>
  );
}
