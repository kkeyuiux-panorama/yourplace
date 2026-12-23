import type { NextConfig } from "next";
import teachers from "./content/teachers.json";
import { areas, instruments } from "./content/site";

/* Old addresses keep working. These are fixed history, so they are read from the seed files, not the CMS. */
const redirects = [
  { source: "/login", destination: "/student/login" },
  { source: "/get_login", destination: "/student/login" },
  { source: "/victoria", destination: "/cities/victoria" },
  { source: "/neighbourhoods/:slug", destination: "/neighborhoods/:slug" },
  { source: "/signup", destination: "/free-trial" },
  { source: "/testimonials", destination: "/#families" },
  ...teachers.flatMap((t) => [
    { source: `/teacher/${t.legacyId}/view`, destination: `/teachers/${t.slug}` },
    ...(t.legacyPath.startsWith("/teacher/") ? [] : [{ source: t.legacyPath, destination: `/teachers/${t.slug}` }]),
  ]),
  ...areas.flatMap((a) => a.legacyIds.map((id) => ({ source: `/neighborhood/${id}/view`, destination: `/neighborhoods/${a.slug}` }))),
  { source: "/neighborhood/16/view", destination: "/cities/victoria" },
  ...instruments.filter((i) => i.legacyPath).map((i) => ({ source: i.legacyPath!, destination: `/teachers?instrument=${i.slug}` })),
  { source: "/lesson/:id/view", destination: "/lessons" },
  ...["legendofzelda", "jurassicpark", "sevennationarmy", "supermario"].map((s) => ({ source: `/${s}`, destination: "/lessons" })),
  { source: "/band/:id/view", destination: "/after-school-programs" },
  { source: "/therandomandevilkids", destination: "/after-school-programs" },
  { source: "/themusicalmasters", destination: "/after-school-programs" },
].map((r) => ({ ...r, permanent: true }));

const config: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "yourplace-images.s3.filebase.com" },
      { protocol: "https", hostname: "cdn.sanity.io" },
    ],
  },
  redirects: async () => redirects,
  headers: async () => [{
    // The vercel.app address is a copy. Search engines should only list the school's own domain.
    source: "/:path*",
    has: [{ type: "host", value: ".*\\.vercel\\.app" }],
    headers: [{ key: "X-Robots-Tag", value: "noindex" }],
  }, {
    source: "/:path*",
    headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ],
  }],
};
export default config;
