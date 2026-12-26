import { ArrowDown } from "lucide-react";

const steps = [
  ["Read", "Cut the document into passages and index each one twice: by meaning and by words."],
  ["Collect", "A language model lists the statements the document makes."],
  ["Search", "Each statement is looked up in the documents that are already approved."],
  ["Judge", "A language model says if the two disagree, and quotes a line from both."],
  ["Check", "Code looks for both quotes in the documents. If one isn't there, the finding goes."],
  ["Decide", "A person sees both lines side by side and picks the one that is true."],
] as const;

export function Pipeline() {
  return (
    <ol className="demo !pl-0 grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {steps.map(([title, text], index) => (
        <li key={title} className="rounded-xl bg-haze p-5">
          <span className="flex items-center gap-2 font-bold text-lg">
            <span className="tabular-nums">{index + 1}</span> {title}
            {index < steps.length - 1 && (
              <ArrowDown aria-hidden className="ml-auto size-5 sm:-rotate-90" />
            )}
          </span>
          <span className="mt-2 block">{text}</span>
        </li>
      ))}
    </ol>
  );
}
