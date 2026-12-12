import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const CANONICAL_URL = process.env.NEXT_PUBLIC_CANONICAL_URL ?? "http://localhost:3000/";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("sitemap.xml", CANONICAL_URL).href,
  };
}
