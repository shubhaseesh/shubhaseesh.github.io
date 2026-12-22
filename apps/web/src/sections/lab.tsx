import Link from "next/link";
import { Section } from "@/components/section";
import { Part } from "@/features/inspect/part";

const experiments = [
  {
    href: "/lab/request-log",
    title: "50,000 rows, about 20 on the page",
    summary:
      "A table you can search, filter and sort as you type. It draws only the rows you can see, using scrolling logic written for this page instead of a library.",
  },
];

export function Lab() {
  return (
    <div className="bg-haze">
      <Part
        name="Lab"
        file="src/sections/lab.tsx"
        note="Small experiments, each in its own folder under src/features, so one can never slow down another page."
      >
        <Section title="Lab">
          <ul className="grid gap-10">
            {experiments.map((item) => (
              <li key={item.href} className="group relative">
                <h3 className="display text-3xl sm:text-5xl">
                  <Link href={item.href} className="stretched group-hover:underline">
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-4 max-w-[60ch] text-lg">{item.summary}</p>
              </li>
            ))}
          </ul>
        </Section>
      </Part>
    </div>
  );
}
