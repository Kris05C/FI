import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://fi.dev";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/courses", "/pricing", "/about", "/contact"],
        disallow: [
          "/api/",
          "/admin/",
          "/dashboard/",
          "/payment/",
          "/_next/",
        ],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  };
}
