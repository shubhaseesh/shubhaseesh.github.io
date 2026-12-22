import type { ReactNode } from "react";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="wrap py-20 sm:py-28">
      <h2 className="display mb-10 text-4xl sm:mb-14 sm:text-6xl">{title}</h2>
      {children}
    </section>
  );
}
