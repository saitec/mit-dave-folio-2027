import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Sounds } from "tonette";
import { site } from "@/content/site";
import { asset, BASE } from "@/lib/asset";
import { sounds } from "@/lib/sounds";
import "./globals.css";

const type = localFont({ src: "./fonts/inter-tight.woff2", variable: "--type", weight: "100 900", display: "swap" });
const pixel = localFont({ src: "./fonts/jersey.woff2", variable: "--pixel", weight: "400", display: "swap", fallback: ["pixel Local"] });
const home = process.env.NEXT_PUBLIC_URL || site.url; // until mitdave.com moves, the share picture comes from wherever the site is

export const metadata: Metadata = {
  metadataBase: new URL(home), title: { default: site.title, template: `%s, ${site.name}` }, description: site.description,
  ...(BASE && { robots: { index: false } }), // in a folder it's a preview: search engines wait for mitdave.com
  openGraph: { title: site.title, description: site.description, url: home, type: "website", images: [{ url: `${home}/og.jpg`, width: 1200, height: 630, alt: "Mit Dave, and six see-through things with working parts inside" }] },
  twitter: { card: "summary_large_image", images: [`${home}/og.jpg`] }, icons: { icon: `${BASE}/icon.png`, apple: `${BASE}/icon.png` },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#faf9fb" };

const pill = (colour: string) => `url(${asset(`/toys/pill-${colour}.webp`)})`; // a folder on GitHub Pages is not the top of a domain, so CSS gets these from here
// Runs before anything paints. Every visit starts on white paper. Dark lasts until the tab is closed.
const boot = `(()=>{let t;try{t=sessionStorage.getItem("theme")}catch{}document.documentElement.dataset.theme=t==="dark"?"dark":"light"})()`;
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${type.variable} ${pixel.variable}`} data-theme="light" style={{ "--pill-clear": pill("clear"), "--pill-orange": pill("orange") } as React.CSSProperties} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body>{children}<Sounds sounds={sounds} /></body>
    </html>
  );
}
