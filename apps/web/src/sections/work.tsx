import Link from "next/link";
import { Picture } from "@/components/picture";
import { Section } from "@/components/section";
import { Part } from "@/features/inspect/part";
import { getWork } from "@/lib/content";

export function Work() {
  const [first, ...rest] = getWork();
  if (!first) return null;

  return (
    <Part
      name="Work"
      file="src/sections/work.tsx"
      note="Reads every file in content/work. The first project gets the picture; adding a project means adding a file."
    >
      <Section title="Work">
        <article className="group relative grid items-center gap-8 lg:grid-cols-[2fr_3fr] lg:gap-14">
          <div>
            <h3 className="display text-4xl sm:text-5xl">
              <Link href={`/work/${first.slug}`} className="stretched group-hover:underline">
                {first.title}
              </Link>
            </h3>
            <p className="mt-5 max-w-[48ch] text-lg">{first.summary}</p>
            <p className="mt-4 text-muted">{first.stack.join(", ")}</p>
          </div>
          {first.image && <Picture {...first.image} />}
        </article>

        <ul className="mt-16 border-line border-b sm:mt-24">
          {rest.map((project) => (
            <li
              key={project.slug}
              className="group relative grid gap-x-14 gap-y-3 border-line border-t py-8 lg:grid-cols-[2fr_3fr]"
            >
              <h3 className="display text-3xl sm:text-4xl">
                <Link href={`/work/${project.slug}`} className="stretched group-hover:underline">
                  {project.title}
                </Link>
              </h3>
              <div>
                <p className="max-w-[60ch] text-lg">{project.summary}</p>
                <p className="mt-2 text-muted">{project.stack.join(", ")}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </Part>
  );
}
