import { Section } from "@/components/section";
import { TechList } from "@/components/tech";

const tools = [
  {
    area: "AI",
    names: [
      "LangChain",
      "LangGraph",
      "RAG",
      "Embeddings",
      "Hybrid search",
      "Agents",
      "Tool calling",
      "Structured outputs",
    ],
  },
  {
    area: "Models and vector search",
    names: [
      "OpenAI",
      "Gemini",
      "Claude",
      "Amazon Bedrock",
      "MongoDB Atlas Vector Search",
      "ChromaDB",
      "Milvus",
    ],
  },
  { area: "Testing", names: ["promptfoo", "Playwright", "Jest", "Labelled test sets"] },
  { area: "Languages", names: ["TypeScript", "JavaScript", "Python", "Go"] },
  {
    area: "Backend and data",
    names: ["Node.js", "NestJS", "FastAPI", "GraphQL", "MongoDB", "PostgreSQL", "Redis", "BullMQ"],
  },
  { area: "Frontend", names: ["React", "Next.js", "Redux", "Tailwind CSS", "Storybook"] },
  { area: "Cloud", names: ["AWS", "Docker", "OpenTofu", "GitHub Actions"] },
];

export function About() {
  return (
    <Section title="About">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="max-w-[60ch] space-y-5 text-xl">
          <p>
            I work on AI features from the data that goes in to the screen where someone reads the
            answer. Most of that work isn't the model. It is what the model gets to see, how its
            answer is checked, and how you find out that it got worse.
          </p>
          <p>
            I like systems that can be wrong in the open: they quote their source, they say when
            they don't know, and a person has the last word. Before AI, I built product interfaces,
            so I can also make the part people touch.
          </p>
        </div>
        <dl className="space-y-6">
          {tools.map(({ area, names }) => (
            <div key={area}>
              <dt className="mb-2 font-bold text-lg">{area}</dt>
              <dd>
                <TechList names={names} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
