import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getWork } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/lab/request-log", ...getWork().map(({ slug }) => `/work/${slug}`)];
  return paths.map((path) => ({ url: site.url + path }));
}
