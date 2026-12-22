import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-md px-4 font-semibold";

const tones = {
  solid: "bg-ink text-ground hover:bg-ink-soft aria-pressed:bg-ink-soft",
  outline: "border-2 border-current hover:bg-ink hover:text-ground hover:border-ink",
  quiet: "px-3 not-aria-pressed:hover:bg-ink/10 aria-pressed:bg-ink aria-pressed:text-ground",
};

type Tone = keyof typeof tones;

export function Button({ tone = "solid", ...props }: ComponentProps<"button"> & { tone?: Tone }) {
  return <button type="button" className={`${base} ${tones[tone]}`} {...props} />;
}

export function ButtonLink({ tone = "solid", ...props }: ComponentProps<"a"> & { tone?: Tone }) {
  return <a className={`${base} ${tones[tone]}`} {...props} />;
}
