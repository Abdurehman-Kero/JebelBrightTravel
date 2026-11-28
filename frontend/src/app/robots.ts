import type { MetadataRoute } from "next";
import { agency } from "@/content/agency";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${agency.url}/sitemap.xml`,
  };
}
