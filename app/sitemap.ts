import type { MetadataRoute } from "next";
import { PUBLISHED, SITE, STATES, path } from "@/lib/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/articles", "/articles/robocall-laws", "/about", "/privacy", "/terms"].map((p) => ({ url: SITE + p, lastModified: PUBLISHED })),
    ...STATES.map((s) => ({ url: SITE + path(s), lastModified: s.checked })),
  ];
}
