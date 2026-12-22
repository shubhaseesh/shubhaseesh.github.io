"use client";

import { useState } from "react";
import { site } from "@/config/site";
import { Button } from "./button";

const labels = { idle: "Copy email", done: "Copied", failed: "Select the address to copy it" };

export function CopyEmail() {
  const [state, setState] = useState<keyof typeof labels>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setState("done");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <Button tone="outline" onClick={copy}>
        {labels[state]}
      </Button>
      <span role="status" className="sr-only">
        {state === "idle" ? "" : labels[state]}
      </span>
    </>
  );
}
