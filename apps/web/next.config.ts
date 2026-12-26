import type { NextConfig } from "next";
import { withTonette } from "tonette/next";

// NEXT_PUBLIC_BASE: "" on mitdave.com, "/repo-name" on GitHub Pages.
const base = process.env.NEXT_PUBLIC_BASE ?? "";
const config: NextConfig = { output: "export", basePath: base, trailingSlash: true, images: { unoptimized: true }, devIndicators: false };
export default withTonette(config);
