import { existsSync } from "node:fs";
import { join } from "node:path";
import { ButtonLink } from "@/components/button";
import { CopyEmail } from "@/components/copy-email";
import { Section } from "@/components/section";
import { site } from "@/config/site";
import { Part } from "@/features/inspect/part";

export function Contact() {
  // Add public/cv.pdf and the download button appears.
  const hasCv = existsSync(join(process.cwd(), "public/cv.pdf"));

  return (
    <div className="bg-field text-on-field">
      <Part
        name="Contact"
        file="src/sections/contact.tsx"
        note="No form yet, because this version has no server. An email link always works."
      >
        <Section title="Contact">
          <p className="max-w-[48ch] text-xl">
            Email is the best way to reach me, about work or about anything on this site.
          </p>
          <p className="mt-6">
            <a
              className="link break-all font-bold text-2xl sm:text-4xl"
              href={`mailto:${site.email}`}
            >
              {site.email}
            </a>
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <CopyEmail />
            <ButtonLink tone="outline" href={site.linkedin}>
              LinkedIn
            </ButtonLink>
            <ButtonLink tone="outline" href={site.github}>
              GitHub
            </ButtonLink>
            {hasCv && (
              <ButtonLink tone="outline" href="/cv.pdf">
                Download CV
              </ButtonLink>
            )}
          </div>
        </Section>
      </Part>
    </div>
  );
}
