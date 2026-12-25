import type { MetadataRoute } from "next";
import { BRAND_CONFIG } from "@/config/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND_CONFIG.name} – AI Learning & Technology Courses`,
    short_name: BRAND_CONFIG.name,
    description:
      "AI subscriptions and technology courses for learners adapting to a changing technology landscape.",
    start_url: "/",
    display: "standalone",
    background_color: "#060913",
    theme_color: "#060913",
    orientation: "any",
    icons: [
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
