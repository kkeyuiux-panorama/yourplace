import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { formSchemas, formTitles, type FormKind } from "./forms";
import { allowRequest } from "./rate-limit";
import { getSettings } from "./content";

const labels: Record<string, string> = { instruments: "Instruments they chose", wants: "Who wants to learn what" };
const reply = (status: number, body: object) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function handleSubmission(kind: FormKind, req: NextRequest) {
  const { phone } = await getSettings();
  const failed = `We couldn't send that. Please try again, or call us at ${phone}.`;

  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) return reply(403, { ok: false, message: failed });
  if (Number(req.headers.get("content-length") ?? 0) > 20_000) return reply(413, { ok: false, message: "That message is too long." });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!(await allowRequest(kind, ip)))
    return reply(429, { ok: false, message: `That's a few requests in a short time. Please wait 10 minutes, or call us at ${phone}.` });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return reply(400, { ok: false, message: failed });
  }

  // Spam: a hidden field people never see, and a form completed faster than anyone can type.
  // Bots get a normal-looking success so they don't adapt.
  if (body.website || Number(body.elapsed) < 2500) return reply(200, { ok: true });

  const parsed = formSchemas[kind].safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return reply(422, { ok: false, message: "Please fix the marked answers, then send again.", errors });
  }

  if (process.env.FORMS_DRY_RUN === "1" && process.env.VERCEL_ENV !== "production") {
    console.info(`[dry run] ${formTitles[kind]} accepted, nothing sent`);
    return reply(200, { ok: true });
  }

  const { RESEND_API_KEY: key, FORMS_FROM: from, FORMS_TO: to } = process.env;
  if (!key || !from || !to) {
    console.error("Form email is not configured");
    return reply(503, { ok: false, message: failed });
  }
  const data = parsed.data as Record<string, string | string[]> & { name: string; email: string };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [to], reply_to: data.email,
        subject: `${formTitles[kind]}: ${data.name.replace(/[\r\n]+/g, " ")}`,
        text: Object.entries(data).filter(([, v]) => v.length).map(([k, v]) => `${labels[k] ?? `${k[0].toUpperCase()}${k.slice(1)}`}: ${Array.isArray(v) ? v.join(", ") : v}`).join("\n\n"),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`Resend returned ${res.status}`);
  } catch (error) {
    console.error("Form email failed", error instanceof Error ? error.message : "");
    return reply(502, { ok: false, message: failed });
  }
  return reply(200, { ok: true });
}
