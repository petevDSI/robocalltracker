import type { MetadataRoute } from "next";
import { SITE } from "@/lib/articles";

// Search engines and AI answer engines are all welcome.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/account"] }, sitemap: `${SITE}/sitemap.xml` };
}
