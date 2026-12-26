import { ButtonLink } from "@/components/button";
import { Section } from "@/components/section";
import { site } from "@/config/site";
import { hasCv } from "@/lib/cv";

export function Contact() {
  return (
    <div className="bg-field text-on-field">
      <Section title="Contact">
        <p className="max-w-[48ch] text-xl">
          LinkedIn is the best way to reach me, about work or about anything on this site.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={site.linkedin}>LinkedIn</ButtonLink>
          <ButtonLink tone="outline" href={site.github}>
            GitHub
          </ButtonLink>
          {hasCv() && (
            <ButtonLink tone="outline" href="/cv.pdf">
              Download CV
            </ButtonLink>
          )}
        </div>
      </Section>
    </div>
  );
}
