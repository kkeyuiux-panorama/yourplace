/* Turns the seed files into a file Sanity can import. Images are fetched by Sanity from their current addresses. */
import { writeFileSync } from "node:fs";
import * as site from "../content/site";
import teachers from "../content/teachers.json";
import faqs from "../content/faqs.json";

const ref = (type: string, slug: string) => ({ _type: "reference", _ref: `${type}-${slug}`, _key: slug });
const one = (type: string, slug: string) => ({ _type: "reference", _ref: `${type}-${slug}` });
const image = (url: string) => ({ _type: "image", _sanityAsset: `image@${url}` });
const slug = (s: string) => ({ _type: "slug", current: s });
const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined));

const docs: object[] = [
  { _id: "settings", _type: "settings", ...clean(site.settings) },
  { _id: "pricing", _type: "pricing", ...site.pricing, rows: site.pricing.rows.map((r) => ({ _key: `m${r.minutes}`, ...r })) },
  { _id: "policies", _type: "policies", ...clean({ reviewedOn: site.policies.reviewedOn }), sections: site.policies.sections.map(({ id, ...s }) => ({ _key: id, anchor: id, ...s })) },
  { _id: "program", _type: "program", ...site.program, projects: site.program.projects.map((p, i) => ({ _key: `p${i}`, name: p.name, detail: p.detail, art: { ...image(p.art.url), alt: p.art.alt } })) },
  ...site.cities.map((c, order) => ({ ...c, _id: `city-${c.slug}`, _type: "city", slug: slug(c.slug), order })),
  ...site.instruments.map((i, order) => ({ ...i, _id: `instrument-${i.slug}`, _type: "instrument", slug: slug(i.slug), order })),
  ...site.areas.map((a, order) => ({ ...clean(a), _id: `area-${a.slug}`, _type: "area", slug: slug(a.slug), city: one("city", a.city), order })),
  ...teachers.map(({ portrait: p, ...t }) => ({ ...clean(t), _id: `teacher-${t.slug}`, _type: "teacher", slug: slug(t.slug), city: one("city", t.city), instruments: t.instruments.map((i) => ref("instrument", i)), areas: t.areas.map((a) => ref("area", a)), portrait: image(p.url), cropX: p.cx, cropY: p.cy, cropWindow: p.window })),
  ...faqs.map((f, order) => ({ ...clean(f), _id: `faq-${order + 1}`, _type: "faq", order })),
  // Permission starts off, so nothing is published until someone at the school confirms it.
  ...site.testimonials.map((t, order) => ({ ...t, _id: `testimonial-${order + 1}`, _type: "testimonial", permission: false, order })),
  ...site.miniLessons.map((l, order) => ({ ...clean(l), _id: `miniLesson-${l.slug}`, _type: "miniLesson", slug: slug(l.slug), instrument: one("instrument", l.instrument), order })),
];
writeFileSync("content/sanity-seed.ndjson", docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote ${docs.length} documents to content/sanity-seed.ndjson`);
