import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Sounds } from "tonette";
import { site } from "@/content/site";
import { BASE } from "@/lib/asset";
import { sounds } from "@/lib/sounds";
import "./globals.css";

const display = localFont({ src: "./fonts/tektur.woff2", variable: "--display", weight: "400 900", display: "swap", fallback: ["display Local"], declarations: [{ prop: "font-stretch", value: "75% 100%" }] });
const reading = localFont({ src: [{ path: "./fonts/chakra-400.woff2", weight: "400" }, { path: "./fonts/chakra-500.woff2", weight: "500" }, { path: "./fonts/chakra-600.woff2", weight: "600" }], variable: "--reading", display: "swap", fallback: ["reading Local"] });
const pixel = localFont({ src: "./fonts/jersey.woff2", variable: "--pixel", weight: "400", display: "swap", fallback: ["pixel Local"] });
const home = process.env.NEXT_PUBLIC_URL || site.url; // until mitdave.com moves, the share picture comes from wherever the site is

export const metadata: Metadata = {
  metadataBase: new URL(home), title: { default: site.title, template: `%s, ${site.name}` }, description: site.description,
  ...(BASE && { robots: { index: false } }), // in a folder it's a preview: search engines wait for mitdave.com
  openGraph: { title: site.title, description: site.description, url: home, type: "website", images: [{ url: `${home}/og.jpg`, width: 1200, height: 630, alt: "A see-through purple handheld console running a small game" }] },
  twitter: { card: "summary_large_image", images: [`${home}/og.jpg`] }, icons: { icon: `${BASE}/icon.png`, apple: `${BASE}/icon.png` },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#05080b" };

// Runs before anything paints. Every visit starts dark. Light lasts until the tab is closed.
const boot = `(()=>{let t;try{t=sessionStorage.getItem("theme")}catch{}document.documentElement.dataset.theme=t==="light"?"light":"dark"})()`;
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${reading.variable} ${pixel.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}<Sounds sounds={sounds} /></body>
    </html>
  );
}
