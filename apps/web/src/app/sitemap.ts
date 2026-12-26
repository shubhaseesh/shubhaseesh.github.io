import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getPosts, getWork } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/lab/request-log",
    "/blog",
    ...getWork().map(({ slug }) => `/work/${slug}`),
    ...getPosts().map(({ slug }) => `/blog/${slug}`),
  ];
  return paths.map((path) => ({ url: site.url + path }));
}
