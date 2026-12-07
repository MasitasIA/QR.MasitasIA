import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/constants/qr";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_CONFIG.url,
      lastModified: new Date("2026-12-06T00:00:00.000Z"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
