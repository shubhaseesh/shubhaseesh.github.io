import { ButtonLink } from "@/components/button";
import { site } from "@/config/site";

export function Hero() {
  return (
    <div className="bg-field text-on-field">
      <section className="wrap pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="mb-8 flex items-center gap-4 sm:mb-10 sm:gap-5">
          {/* biome-ignore lint/performance/noImgElement: a static export has no image server */}
          <img
            src="/shubhaseesh-face.webp"
            alt=""
            width={320}
            height={320}
            className="size-20 rounded-full sm:size-28"
          />
          <p className="text-lg sm:text-xl">
            <strong className="block">{site.name}</strong>
            {site.role}
          </p>
        </div>
        <h1 className="display max-w-[17ch] text-[clamp(2.6rem,6vw,5.75rem)]">
          I build AI products, end to end
        </h1>
        <p className="mt-8 max-w-[52ch] text-xl sm:text-2xl">
          I'm an AI engineer in Bengaluru. I work on agents, retrieval, language model pipelines and
          the tests that show whether they're right. I build the interfaces too.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={site.ai}>See my AI work</ButtonLink>
          <ButtonLink tone="outline" href={site.work}>
            Try the UI demos
          </ButtonLink>
        </div>
      </section>
    </div>
  );
}
