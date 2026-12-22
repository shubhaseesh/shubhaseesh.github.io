import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import type { ComponentProps } from "react";
import { Picture } from "./picture";

/** Components that any content file can use. */
const components = {
  a: ({ href = "", ...props }: ComponentProps<"a">) => <Link href={href} {...props} />,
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
