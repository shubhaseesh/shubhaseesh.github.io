import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mdx } from "@/components/mdx";
import { dateLabel, getPosts } from "@/lib/content";

export const dynamicParams = false;
export const generateStaticParams = () => getPosts().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPosts().find((item) => item.slug === slug);
  return { title: post?.title, description: post?.summary };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const all = getPosts();
  const post = all.find((item) => item.slug === slug);
  if (!post) notFound();
  const others = all.filter((item) => item.slug !== slug).slice(0, 2);

  return (
    <article>
      <div className="bg-field text-on-field">
        <header className="wrap pt-8 pb-12 sm:pt-12 sm:pb-16">
          <Link href="/blog" className="link inline-flex min-h-11 items-center font-semibold">
            All posts
          </Link>
          <h1 className="display mt-4 max-w-[20ch] text-[clamp(2.25rem,5.5vw,4.75rem)]">
            {post.title}
          </h1>
          <p className="mt-6 max-w-[56ch] text-xl">{post.summary}</p>
          <p className="mt-6">
            <strong>{post.topic}</strong>, <time dateTime={post.date}>{dateLabel(post.date)}</time>,{" "}
            {post.minutes} min read
          </p>
        </header>
      </div>
      <div className="wrap pt-6 pb-16 sm:pt-10 sm:pb-24">
        <Mdx source={post.body} />
      </div>
      {others.length > 0 && (
        <nav aria-label="More posts" className="bg-haze">
          <div className="wrap py-14">
            <p className="mb-6 text-muted">Read next</p>
            <ul className="grid gap-10 md:grid-cols-2">
              {others.map((item) => (
                <li key={item.slug} className="group relative">
                  <Link
                    href={`/blog/${item.slug}`}
                    className="display stretched text-2xl group-hover:underline sm:text-3xl"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </article>
  );
}
