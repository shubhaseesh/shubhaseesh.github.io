import { site } from "@/config/site";

export function Footer() {
  return (
    <footer className="wrap flex flex-wrap justify-between gap-x-8 border-line border-t py-8 text-muted">
      <p>
        {site.name}, {site.location}
      </p>
      <p>
        <a className="link" href={site.source.replace("/blob/develop/apps/web", "")}>
          Source code for this site
        </a>
      </p>
    </footer>
  );
}
