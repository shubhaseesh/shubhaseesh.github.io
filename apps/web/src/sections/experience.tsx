import { Mdx } from "@/components/mdx";
import { Section } from "@/components/section";
import { getExperience } from "@/lib/content";

export function Experience() {
  return (
    <Section title="Experience">
      <ol className="border-line border-b">
        {getExperience().map((job) => (
          <li
            key={job.slug}
            className="grid gap-x-14 gap-y-2 border-line border-t py-8 lg:grid-cols-[2fr_3fr]"
          >
            <p className="text-lg text-muted">{job.period}</p>
            <div>
              <h3 className="font-bold text-2xl">{job.role}</h3>
              {job.body && <Mdx source={job.body} />}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-muted">
        Master of Computer Application, Babasaheb Bhimrao Ambedkar Bihar University, 2016 to 2021
      </p>
    </Section>
  );
}
