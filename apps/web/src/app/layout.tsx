import "@fontsource-variable/anek-latin/standard.css";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { sections } from "@/config/sections";
import { site } from "@/config/site";
import { themeScript } from "@/features/theme/script";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.role}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, images: ["/og.png"] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const links = [
    { href: site.ai, label: "AI work" },
    { href: site.work, label: "UI work" },
    { href: "/blog", label: "Blog" },
    ...sections.flatMap(({ id, nav }) => (nav ? { href: `/#${id}`, label: nav } : [])),
  ];

  return (
    // The script below sets data-theme before React starts, so the server and browser differ here.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: our own fixed string */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-ink focus:p-3 focus:text-ground"
        >
          Skip to content
        </a>
        <Header links={links} />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
