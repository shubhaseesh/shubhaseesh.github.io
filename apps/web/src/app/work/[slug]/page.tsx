import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/button";
import { Mdx } from "@/components/mdx";
import { Part } from "@/features/inspect/part";
import { getWork } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => getWork().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getWork().find((item) => item.slug === slug);
  return { title: project?.title, description: project?.summary };
}

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const all = getWork();
  const index = all.findIndex((item) => item.slug === slug);
  const project = all[index];
  if (!project) notFound();
  const next = all[(index + 1) % all.length];

  return (
    <article>
      <div className="bg-field text-on-field">
        <Part
          name="Project header"
          file="src/app/work/[slug]/page.tsx"
          note={`Title, role and tools come from the top of content/work/${slug}.mdx.`}
        >
          <header className="wrap pt-12 pb-14 sm:pt-20 sm:pb-20">
            <h1 className="display text-[clamp(2.5rem,7vw,6.5rem)]">{project.title}</h1>
            <p className="mt-6 max-w-[56ch] text-xl sm:text-2xl">{project.summary}</p>
            <dl className="mt-10 grid gap-x-10 gap-y-4 sm:grid-cols-[auto_auto_1fr]">
              <Fact label="Role" value={project.role} />
              <Fact label="When" value={project.year} />
              <Fact label="Built with" value={project.stack.join(", ")} />
            </dl>
            {(project.live || project.code) && (
              <div className="mt-10 flex flex-wrap gap-3">
                {project.live && <ButtonLink href={project.live}>Open the app</ButtonLink>}
                {project.code && (
                  <ButtonLink tone="outline" href={project.code}>
                    View the code
                  </ButtonLink>
                )}
              </div>
            )}
          </header>
        </Part>
      </div>

      <Part
        name="Project story"
        file={`content/work/${slug}.mdx`}
        note="A text file with Markdown and a few components. Writing a new one needs no code."
      >
        <div className="wrap py-14 sm:py-20">
          <Mdx source={project.body} />
        </div>
      </Part>

      {next && next.slug !== slug && (
        <nav aria-label="More work" className="bg-haze">
          <div className="group wrap relative py-14">
            <p className="mb-2 text-muted">Next project</p>
            <Link
              href={`/work/${next.slug}`}
              className="display stretched text-4xl group-hover:underline sm:text-5xl"
            >
              {next.title}
            </Link>
          </div>
        </nav>
      )}
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-bold">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
