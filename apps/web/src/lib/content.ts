import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { z } from "zod";

/** Each folder in content/ has a schema. A mistake in a file fails the build and names the file. */
const workSchema = z.strictObject({
  title: z.string(),
  summary: z.string().max(220),
  role: z.string(),
  year: z.string(),
  stack: z.array(z.string()).min(1),
  order: z.number(),
  live: z.url().optional(),
  code: z.url().optional(),
});

const experienceSchema = z.strictObject({
  role: z.string(),
  period: z.string(),
  order: z.number(),
});

const postSchema = z.strictObject({
  title: z.string(),
  summary: z.string().max(220),
  /** In quotes, as "2026-12-26". The newest post comes first. */
  date: z.iso.date(),
  topic: z.string(),
  /** Comes first among posts of the same day, and shows on the homepage. */
  pinned: z.boolean().optional(),
});

function readFolder<T extends object>(folder: string, schema: z.ZodType<T>) {
  const path = join(process.cwd(), "content", folder);
  return readdirSync(path)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => {
      const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(
        readFileSync(join(path, file), "utf8").replaceAll("\r\n", "\n"),
      );
      const result = schema.safeParse(match ? parse(match[1] ?? "") : undefined);
      if (!match || !result.success) {
        const why = result.error ? z.prettifyError(result.error) : "missing --- block at the top";
        throw new Error(`content/${folder}/${file}\n${why}`);
      }
      return { ...result.data, slug: file.replace(/\.mdx$/, ""), body: (match[2] ?? "").trim() };
    });
}

const byOrder = (a: { order: number }, b: { order: number }) => a.order - b.order;

export const getWork = () => readFolder("work", workSchema).sort(byOrder);
export const getExperience = () => readFolder("experience", experienceSchema).sort(byOrder);
export const getPosts = () =>
  readFolder("blog", postSchema)
    .map((post) => ({
      ...post,
      minutes: Math.max(1, Math.round(post.body.split(/\s+/).length / 200)),
    }))
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) ||
        Number(b.pinned ?? false) - Number(a.pinned ?? false) ||
        a.slug.localeCompare(b.slug),
    );

export const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
