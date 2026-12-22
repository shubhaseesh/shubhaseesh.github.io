import { Section } from "@/components/section";
import { Part } from "@/features/inspect/part";

const tools = [
  { area: "Interfaces", items: "React, Next.js, TypeScript, Redux Toolkit, Tailwind CSS, Figma" },
  { area: "Services", items: "Node.js, Express, Python, FastAPI, GraphQL, Hasura" },
  { area: "Data and delivery", items: "PostgreSQL, MySQL, MongoDB, Docker, AWS Lambda" },
];

export function About() {
  return (
    <Part
      name="About"
      file="src/sections/about.tsx"
      note="Plain text on purpose. Skill bars and percentages don't measure anything."
    >
      <Section title="About">
        <div className="grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-20">
          <div className="max-w-[60ch] space-y-5 text-xl">
            <p>
              I work across the whole product. I can take a feature from the first screen through to
              the service and data that support it, so I know what an interface costs to run as well
              as how it should feel.
            </p>
            <p>
              On the frontend I care about the parts people notice only when they're missing: pages
              that load quickly, controls that work from a keyboard, and errors that say what to do
              next.
            </p>
          </div>
          <dl className="space-y-6">
            {tools.map((group) => (
              <div key={group.area}>
                <dt className="font-bold text-lg">{group.area}</dt>
                <dd className="text-muted">{group.items}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
    </Part>
  );
}
