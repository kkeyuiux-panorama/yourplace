/* Runs before and after `next build`. A production build must never show drafts or preview notes. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import nextEnv from "@next/env";

const stop = (why) => { console.error(`\nProduction build stopped. ${why}\nFor a preview build, run: npm run build:preview\n`); process.exit(1); };
nextEnv.loadEnvConfig(process.cwd(), false, { info() {}, error: console.error });

if (["preview", "development"].includes(process.env.VERCEL_ENV ?? "")) process.exit(0);
// Pages built on request aren't in the output below, so the switch itself has to be off.
if (process.env.SHOW_DRAFTS === "1") stop("SHOW_DRAFTS is on, so preview notes and draft cities would be public. Set SHOW_DRAFTS=0.");

if (process.argv[2] === "after") {
  const root = join(process.cwd(), ".next/server/app");
  const bad = readdirSync(root, { recursive: true }).filter((f) => /\.(html|rsc)$/.test(f) && readFileSync(join(root, f), "utf8").includes("data-preview-note"));
  if (bad.length) stop(`These pages contain a preview note:\n${bad.join("\n")}`);
  console.log("No preview notes in the build.");
}
