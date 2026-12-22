import type { ReactNode } from "react";
import { site } from "@/config/site";

type PartProps = {
  name: string;
  /** Path from apps/web, used for the source link. */
  file: string;
  note: string;
  children: ReactNode;
};

/** Wraps part of a page so Inspect can name it, explain it and link to its code. */
export function Part({ name, file, note, children }: PartProps) {
  return (
    <div className="part">
      <div className="part-note">
        <strong>{name}</strong>
        <span>{note}</span>
        <a href={`${site.source}/${file}`}>
          View code<span className="sr-only"> for {name}</span>
        </a>
      </div>
      {children}
    </div>
  );
}
