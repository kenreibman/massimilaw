import type { MetadataRoute } from "next";
import { practiceAreas } from "./data/practiceAreas";
import { SITE_URL } from "./lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/about",
    "/practice",
    ...Object.keys(practiceAreas).map((slug) => `/practice/${slug}`),
    "/privacy-policy",
    "/terms-of-service",
    "/cookie-policy",
  ];
  return paths.map((path) => ({ url: `${SITE_URL}${path}` }));
}
