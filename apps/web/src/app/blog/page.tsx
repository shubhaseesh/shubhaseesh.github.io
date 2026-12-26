import type { Metadata } from "next";
import Link from "next/link";
import { dateLabel, getPosts } from "@/lib/content";

const about =
  "Notes on building AI systems and interfaces: what broke, why, and what I did about it.";

export const metadata: Metadata = { title: "Blog", description: about };

export default function BlogPage() {
  return (
    <>
      <div className="bg-field text-on-field">
        <header className="wrap pt-10 pb-14 sm:pt-16 sm:pb-20">
          <h1 className="display text-[clamp(2.75rem,8vw,6.5rem)]">Blog</h1>
          <p className="mt-5 max-w-[48ch] text-xl sm:text-2xl">{about}</p>
        </header>
      </div>
      <ul className="wrap py-10 sm:py-14">
        {getPosts().map((post) => (
          <li
            key={post.slug}
            className="group relative grid gap-x-14 gap-y-3 border-line border-b py-10 last:border-b-0 lg:grid-cols-[1fr_3fr]"
          >
            <p className="text-muted">
              <span className="block font-bold text-ink">{post.topic}</span>
              <time dateTime={post.date}>{dateLabel(post.date)}</time>, {post.minutes} min read
            </p>
            <div>
              <h2 className="display text-3xl sm:text-4xl">
                <Link href={`/blog/${post.slug}`} className="stretched group-hover:underline">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-4 max-w-[60ch] text-lg">{post.summary}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
