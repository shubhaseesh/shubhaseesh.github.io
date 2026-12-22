import { ButtonLink } from "@/components/button";
import { InspectButton } from "@/features/inspect/inspect-button";
import { Part } from "@/features/inspect/part";

export function Hero() {
  return (
    <div className="bg-field text-on-field">
      <Part
        name="Hero"
        file="src/sections/hero.tsx"
        note="You are inspecting the page. Every outlined part is a component. The button changes one attribute, and CSS does the rest."
      >
        <section className="wrap pt-14 pb-16 sm:pt-24 sm:pb-24">
          <h1 className="display text-[clamp(2.6rem,8vw,7.5rem)]">
            I build React interfaces and the systems behind them
          </h1>
          <p className="mt-8 max-w-[52ch] text-xl sm:text-2xl">
            I'm an AI engineer in Bengaluru, with more than four years across React, Node.js and
            Python. Press Inspect to see how this page is made.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <InspectButton long />
            <ButtonLink tone="outline" href="#work">
              See my work
            </ButtonLink>
          </div>
        </section>
      </Part>
    </div>
  );
}
