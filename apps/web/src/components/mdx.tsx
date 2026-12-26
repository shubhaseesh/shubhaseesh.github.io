import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import type { ComponentProps } from "react";
import { Pipeline } from "@/features/search-lab/figures";
import { SearchLab } from "@/features/search-lab/search-lab";
import { DataFlow } from "@/features/showcase/data-flow";
import { Picture } from "./picture";
import { Tech } from "./tech";

/** Components that any content file can use. */
const components = {
  DataFlow,
  Pipeline,
  SearchLab,
  Tech,
  a: ({ href = "", ...props }: ComponentProps<"a">) => <Link href={href} {...props} />,
  // Long code scrolls sideways, so it has to be reachable with a keyboard.
  // biome-ignore lint/a11y/noNoninteractiveTabindex: lets keyboards scroll the code
  pre: (props: ComponentProps<"pre">) => <pre tabIndex={0} {...props} />,
  Figure: (props: ComponentProps<typeof Picture>) => (
    <figure>
      <Picture {...props} />
    </figure>
  ),
};

export function Mdx({ source }: { source: string }) {
  return (
    <div className="prose">
      <MDXRemote source={source} components={components} />
    </div>
  );
}
