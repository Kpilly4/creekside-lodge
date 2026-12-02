import type { MetadataRoute } from "next";
import { faqReady } from "@/app/(information)/faq/content";
import { stayOptions } from "@/lib/content/stays";
import { siteUrl } from "@/lib/site";

const pages = ["", "/location", "/gallery", "/contact", ...(faqReady ? ["/faq"] : []), "/terms", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...pages, ...stayOptions.map(({ value }) => `/stays/${value}`)].map((path) => ({ url: `${siteUrl}${path}` }));
}
