import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import type { ComponentProps } from "react";
import { CustomerPlatform } from "@/features/customer-platform/customer-platform";
import { Picture } from "./picture";

/** Components that any content file can use. */
const components = {
  a: ({ href = "", ...props }: ComponentProps<"a">) => <Link href={href} {...props} />,
  CustomerPlatform: () => (
    <div className="demo">
      <CustomerPlatform />
    </div>
  ),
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
