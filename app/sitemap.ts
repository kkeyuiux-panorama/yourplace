import type { MetadataRoute } from "next";
import { getAreas, getCities, getTeachers } from "@/lib/content";
import { siteUrl } from "@/lib/seo";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [teachers, areas, cities] = await Promise.all([getTeachers(), getAreas(), getCities()]);
  const live = new Set(cities.filter((c) => c.status === "live").map((c) => c.slug));
  return ["", "/about", "/teachers", "/pricing", "/policies", "/lessons", "/faq", "/contact", "/after-school-programs", "/teach", "/free-trial", "/student/login",
    ...[...live].map((c) => `/cities/${c}`),
    ...areas.filter((a) => live.has(a.city) && teachers.some((t) => t.areas.includes(a.slug))).map((a) => `/neighborhoods/${a.slug}`),
    ...teachers.map((t) => `/teachers/${t.slug}`)].map((p) => ({ url: `${siteUrl}${p}` }));
}
