/** Technology names and their logos in public/tech. */
const logos: Record<string, string> = {
  "Amazon Bedrock": "bedrock.svg",
  AWS: "aws.svg",
  "AWS Lambda": "lambda.svg",
  BullMQ: "bullmq.webp",
  ChromaDB: "chroma.webp",
  Claude: "claude.svg",
  Docker: "docker.svg",
  DSPy: "dspy.webp",
  FastAPI: "fastapi.svg",
  Gemini: "gemini.svg",
  "GitHub Actions": "githubactions.svg",
  Go: "go.svg",
  GraphQL: "graphql.svg",
  Hasura: "hasura.svg",
  JavaScript: "javascript.svg",
  Jest: "jest.svg",
  LangChain: "langchain.svg",
  LangGraph: "langgraph.svg",
  MDX: "mdx.svg",
  Milvus: "milvus.svg",
  MongoDB: "mongodb.svg",
  "MongoDB Atlas Vector Search": "mongodb.svg",
  NestJS: "nestjs.svg",
  "Next.js": "nextjs.svg",
  "Node.js": "nodejs.svg",
  OpenAI: "openai.svg",
  OpenTofu: "opentofu.svg",
  Playwright: "playwright.svg",
  PostgreSQL: "postgresql.svg",
  promptfoo: "promptfoo.svg",
  Python: "python.svg",
  React: "react.svg",
  "React Flow": "reactflow.webp",
  Redis: "redis.svg",
  Redux: "redux.svg",
  "shadcn/ui": "shadcn.svg",
  Storybook: "storybook.svg",
  "Tailwind CSS": "tailwind.svg",
  TypeScript: "typescript.svg",
};

/** A technology's name with its logo in front. Without a logo it is just the name. */
export function Tech({ children: name }: { children: string }) {
  const file = logos[name];
  if (!file) return name;
  return (
    <span className="whitespace-nowrap">
      {/* The tile stays white in the dark theme, because some logos are black. */}
      <span className="mr-[0.35em] ml-[0.1em] inline-grid size-[1.5em] place-items-center rounded-[0.35em] bg-white align-[-0.27em] ring-1 ring-line">
        {/* biome-ignore lint/performance/noImgElement: a static export has no image server */}
        <img
          src={`/tech/${file}`}
          alt=""
          width={24}
          height={24}
          loading="lazy"
          className="!m-0 size-[1.1em] object-contain"
        />
      </span>
      {name}
    </span>
  );
}

export function TechList({ names }: { names: readonly string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2.5">
      {names.map((name) => (
        <li key={name}>
          <Tech>{name}</Tech>
        </li>
      ))}
    </ul>
  );
}
