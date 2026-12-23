import { titleCase } from "@/lib/title-case";
import type { Metadata } from "next";
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://yourplacemusic.ca").replace(/\/$/, "");
export const page = (path: string, title: string, description: string, extra: Metadata = {}): Metadata => ({
  title: titleCase(title), description, alternates: { canonical: path }, openGraph: { title: titleCase(title), description, url: path, type: "website", siteName: "YourPlace Music School", locale: "en_CA" }, ...extra,
});
