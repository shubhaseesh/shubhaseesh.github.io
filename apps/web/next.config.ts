import type { NextConfig } from "next";

const config: NextConfig = {
  // Plain files in out/, so any static host can serve the site.
  output: "export",
  reactCompiler: true,
};

export default config;
