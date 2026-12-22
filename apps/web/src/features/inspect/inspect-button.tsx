"use client";

import { Button } from "@/components/button";
import { useInspect } from "./store";

export function InspectButton({ long = false }: { long?: boolean }) {
  const { on, toggle } = useInspect();
  return (
    <Button tone={long ? "solid" : "quiet"} aria-pressed={on} onClick={toggle}>
      {long ? "Inspect this page" : "Inspect"}
    </Button>
  );
}
