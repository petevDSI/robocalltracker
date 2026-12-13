import type { MetadataRoute } from "next";
import { GUIDES, guidePath } from "@/lib/guides";
import { PUBLISHED, SITE, STATES, path } from "@/lib/articles";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...["", "/unwanted", "/articles", "/articles/robocall-laws", "/resources", "/tools/file-fingerprint-checker", "/tools/complaint-summary", "/tools/call-time-converter", "/tools/stop-request-timeline", "/faq", "/about", "/privacy", "/terms"].map((p) => ({ url: SITE + p, lastModified: PUBLISHED })),
    ...GUIDES.map((g) => ({ url: SITE + guidePath(g), lastModified: g.checked })),
    ...STATES.map((s) => ({ url: SITE + path(s), lastModified: s.checked })),
  ];
}
