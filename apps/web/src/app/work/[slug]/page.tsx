import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/button";
import { Mdx } from "@/components/mdx";
import { TechList } from "@/components/tech";
import { Showcase } from "@/features/showcase/showcase";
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
  // A line with <Screens /> in the file marks where the interactive screens go.
  const [intro = "", story] = project.body.split("<Screens />");

  const facts = (
    <dl className="mt-10 grid gap-x-10 gap-y-4 sm:grid-cols-[auto_auto_1fr]">
      <Fact label="Role" value={project.role} />
      <Fact label="When" value={project.year} />
      <Fact label="Built with" value={<TechList names={project.stack} />} />
    </dl>
  );

  return (
    <article>
      <div className="bg-field text-on-field">
        <header className={story ? "wrap pt-6 pb-8" : "wrap pt-12 pb-14 sm:pt-20 sm:pb-20"}>
          <h1
            className={
              story
                ? "display text-[clamp(2rem,4.5vw,4rem)]"
                : "display text-[clamp(2.5rem,7vw,6.5rem)]"
            }
          >
            {project.title}
          </h1>
          <p
            className={
              story ? "mt-4 max-w-[75ch] text-lg" : "mt-6 max-w-[56ch] text-xl sm:text-2xl"
            }
          >
            {project.summary}
          </p>
          {!story && facts}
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
      </div>

      {intro.trim() && (
        <div className="wrap py-14 sm:py-20">
          <Mdx source={intro} />
        </div>
      )}

      {story && (
        <>
          <Showcase />
          <div className="wrap py-14 sm:py-20">
            <Mdx source={story} />
            {facts}
          </div>
        </>
      )}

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

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="font-bold">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
