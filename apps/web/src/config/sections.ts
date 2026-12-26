import type { ComponentType } from "react";
import { About } from "@/sections/about";
import { AiWork } from "@/sections/ai-work";
import { Contact } from "@/sections/contact";
import { Experience } from "@/sections/experience";
import { Hero } from "@/sections/hero";
import { Lab } from "@/sections/lab";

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
  { id: "ai-work", component: AiWork, enabled: true },
  { id: "about", component: About, enabled: true, nav: "About" },
  { id: "experience", component: Experience, enabled: true, nav: "Experience" },
  { id: "lab", component: Lab, enabled: true },
  { id: "contact", component: Contact, enabled: true, nav: "Contact" },
];

export const sections = all.filter((section) => section.enabled);
