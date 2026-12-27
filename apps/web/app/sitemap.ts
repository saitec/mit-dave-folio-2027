import type { MetadataRoute } from "next";
import { order, site } from "@/content/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap { return ["/", "/play/", "/work/", "/about/", ...order.map((s) => `/work/${s}/`)].map((p) => ({ url: site.url + p })); }
