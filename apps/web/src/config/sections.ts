import type { ComponentType } from "react";
import { About } from "@/sections/about";
import { Contact } from "@/sections/contact";
import { Experience } from "@/sections/experience";
import { Hero } from "@/sections/hero";
import { Lab } from "@/sections/lab";
import { Work } from "@/sections/work";

type Section = {
  /** Also the link target: /#id */
  id: string;
  component: ComponentType;
  enabled: boolean;
  /** Set this to show the section in the menu. */
  nav?: string;
};

/** The homepage and the menu are both built from this list, in this order. */
const all: Section[] = [
  { id: "top", component: Hero, enabled: true },
  { id: "work", component: Work, enabled: true, nav: "Work" },
  { id: "lab", component: Lab, enabled: true, nav: "Lab" },
  { id: "about", component: About, enabled: true, nav: "About" },
  { id: "experience", component: Experience, enabled: true, nav: "Experience" },
  { id: "contact", component: Contact, enabled: true, nav: "Contact" },
];

export const sections = all.filter((section) => section.enabled);
