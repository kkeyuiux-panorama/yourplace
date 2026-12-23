import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";
export default (): MetadataRoute.Robots => ({ rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${siteUrl}/sitemap.xml` });
