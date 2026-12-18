import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        allow: ["/", "/mau", "/mau/", "/bang-gia", "/lien-he"],
        disallow: [
          "/api/",
          "/auth/",
          "/tao-thiep/",
          "/thanh-toan",
          "/thiep-cua-toi",
          "/dang-nhap",
          "/thu-nghiem/",
          "/thiep/",
        ],
        userAgent: "*",
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
