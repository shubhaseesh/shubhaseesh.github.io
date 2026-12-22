import Link from "next/link";
import { site } from "@/config/site";
import { InspectButton } from "@/features/inspect/inspect-button";
import { ThemeButton } from "@/features/theme/theme-button";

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
          <InspectButton />
          <ThemeButton />
        </div>
        <nav aria-label="Main" className="-mx-2 w-full lg:ml-auto lg:w-auto">
          <ul className="flex flex-wrap">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="flex min-h-11 items-center px-2 hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
