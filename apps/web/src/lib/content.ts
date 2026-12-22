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
  image: z
    .strictObject({ src: z.string().startsWith("/work/"), alt: z.string().min(10) })
    .optional(),
});

const experienceSchema = z.strictObject({
  role: z.string(),
  period: z.string(),
  order: z.number(),
});

function readFolder<T extends { order: number }>(folder: string, schema: z.ZodType<T>) {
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
    })
    .sort((a, b) => a.order - b.order);
}

export const getWork = () => readFolder("work", workSchema);
export const getExperience = () => readFolder("experience", experienceSchema);
