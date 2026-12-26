import Link from "next/link";
import { ButtonLink } from "@/components/button";
import { Section } from "@/components/section";
import { site } from "@/config/site";
import { getPosts } from "@/lib/content";

const findings = [
  {
    title: "Search was the weak step",
    text: "Known conflicts were lost before the language model saw them. Fixing the order of the results brought them back.",
  },
  {
    title: "The model skipped text",
    text: "The embedding model ignored the end of long passages, without an error. Reading them in windows fixed it in tests.",
  },
  {
    title: "Not every difference is a conflict",
    text: "Telling the review what each document is about removed almost all of the false alarms.",
  },
];

export function AiWork() {
  return (
    <Section title="AI work">
      <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <h3 className="display text-3xl sm:text-4xl">
            <Link href={site.ai} className="hover:underline">
              Finding documents that disagree
            </Link>
          </h3>
          <p className="mt-5 max-w-[48ch] text-lg">
            Search and AI review that finds where a new document contradicts an approved one, and
            shows the exact line from both. It includes a search engine you can try.
          </p>
          <div className="mt-7">
            <ButtonLink href={site.ai}>Read it and try the search</ButtonLink>
          </div>
        </div>
        <ul className="divide-y-2 divide-line border-line border-y-2">
          {findings.map((item) => (
            <li key={item.title} className="grid gap-x-8 gap-y-1 py-5 sm:grid-cols-[2fr_3fr]">
              <h4 className="font-bold text-xl leading-snug">{item.title}</h4>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
      <ul className="mt-14 grid gap-5 md:grid-cols-2">
        {getPosts()
          .filter((post) => post.pinned)
          .map((post) => (
            <li key={post.slug} className="group relative rounded-2xl bg-haze p-7">
              <p className="font-semibold text-muted">{post.topic}</p>
              <h3 className="display mt-2 text-2xl">
                <Link href={`/blog/${post.slug}`} className="stretched group-hover:underline">
                  {post.title}
                </Link>
              </h3>
              <p className="mt-3">{post.summary}</p>
            </li>
          ))}
      </ul>
    </Section>
  );
}
