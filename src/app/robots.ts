import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/courses", "/pricing", "/about", "/contact", "/legal/"],
        disallow: [
          "/api/",
          "/admin/",
          "/dashboard/",
          "/payment/",
          "/auth/forgot-password",
          "/auth/reset-password",
          "/_next/",
        ],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  };
}
