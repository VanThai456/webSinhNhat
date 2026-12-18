import type { MetadataRoute } from "next";
import { sampleInvitations } from "@/lib/invitation-catalog";
import { buildAbsoluteUrl } from "@/lib/seo";

const SITE_LAST_MODIFIED = new Date("2026-12-18T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    {
      changeFrequency: "weekly",
      lastModified: SITE_LAST_MODIFIED,
      priority: 1,
      url: buildAbsoluteUrl("/"),
    },
    {
      changeFrequency: "weekly",
      lastModified: SITE_LAST_MODIFIED,
      priority: 0.9,
      url: buildAbsoluteUrl("/mau"),
    },
    {
      changeFrequency: "monthly",
      lastModified: SITE_LAST_MODIFIED,
      priority: 0.85,
      url: buildAbsoluteUrl("/bang-gia"),
    },
    {
      changeFrequency: "monthly",
      lastModified: SITE_LAST_MODIFIED,
      priority: 0.6,
      url: buildAbsoluteUrl("/lien-he"),
    },
  ];

  const samplePages: MetadataRoute.Sitemap = sampleInvitations.map((sample) => ({
    changeFrequency: "monthly",
    lastModified: SITE_LAST_MODIFIED,
    priority: 0.8,
    url: buildAbsoluteUrl(`/mau/${sample.id}`),
  }));

  return [...staticPages, ...samplePages];
}
