import Link from "next/link";
import { site } from "@/config/site";
import { ThemeButton } from "@/features/theme/theme-button";
import { hasCv } from "@/lib/cv";

export function Header({ links }: { links: { href: string; label: string }[] }) {
  return (
    <header className="bg-field text-on-field">
      {site.underConstruction && (
        <p className="bg-ink py-2 text-ground">
          <span className="wrap block">
            <strong>This website is under construction.</strong> More of my work is on the way.
          </span>
        </p>
      )}
      <div className="wrap flex flex-wrap items-center gap-x-6 py-3">
        <Link href="/" className="flex min-h-11 items-center font-bold text-lg">
          {site.name}
        </Link>
        <div className="ml-auto flex items-center lg:order-last lg:ml-0">
          <ThemeButton />
        </div>
        <nav aria-label="Main" className="-mx-1 w-full sm:-mx-2 lg:ml-auto lg:w-auto">
          <ul className="flex flex-wrap max-sm:justify-between">
            {links.map((link) => (
              // One link fewer on a phone keeps the menu on one row. About is a short scroll away.
              <li key={link.href} className={link.href === "/#about" ? "max-sm:hidden" : undefined}>
                <Link
                  href={link.href}
                  className="flex min-h-11 items-center px-1 hover:underline sm:px-2"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {hasCv() && (
              <li>
                <a
                  href="/cv.pdf"
                  className="flex min-h-11 items-center px-1 hover:underline sm:px-2"
                >
                  CV
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
