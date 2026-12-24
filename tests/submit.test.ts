import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleSubmission } from "@/lib/submit";

const good = { name: "Test Person", email: "test@example.com", student: "child", instrument: "Piano", area: "Langford", elapsed: 9000 };
let ip = 0;
const send = (body: unknown, headers: Record<string, string> = {}) =>
  handleSubmission("trial", new NextRequest("http://localhost/api/trial", { method: "POST", body: JSON.stringify(body), headers: { host: "localhost", "x-forwarded-for": `10.0.0.${++ip}`, ...headers } }));
const mail = vi.fn();

beforeEach(() => {
  mail.mockReset().mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", mail);
  vi.stubEnv("RESEND_API_KEY", "test"); vi.stubEnv("FORMS_FROM", "a@example.com"); vi.stubEnv("FORMS_TO", "b@example.com"); vi.stubEnv("FORMS_DRY_RUN", "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("form submissions", () => {
  it("emails a valid request", async () => {
    expect((await send(good)).status).toBe(200);
    expect(JSON.parse(mail.mock.calls[0][1].body)).toMatchObject({ to: ["b@example.com"], reply_to: "test@example.com" });
  });
  it("passes on the city, neighbourhood and instrument the visitor chose", async () => {
    await send({ ...good, city: "Victoria" });
    const sent = mail.mock.calls[0][1].body;
    for (const v of ["Victoria", "Langford", "Piano"]) expect(sent).toContain(v);
  });
  it("lists every instrument and who wants what", async () => {
    expect((await send({ ...good, student: "several", instrument: "Multiple instruments", instruments: ["Piano", "Guitar"], wants: "A child on piano, an adult on guitar" })).status).toBe(200);
    const { text } = JSON.parse(mail.mock.calls[0][1].body);
    expect(text).toContain("Instruments they chose: Piano, Guitar");
    expect(text).toContain("Who wants to learn what: A child on piano, an adult on guitar");
  });
  it("leaves the instrument list out when there isn't one, and refuses a bad one", async () => {
    await send(good);
    expect(JSON.parse(mail.mock.calls[0][1].body).text).not.toContain("Instruments they chose");
    expect((await send({ ...good, instruments: "Piano" })).status).toBe(422);
    expect((await send({ ...good, instruments: Array(13).fill("Piano") })).status).toBe(422);
  });
  it("explains invalid fields", async () => {
    const res = await send({ ...good, email: "nope", student: "" });
    expect(res.status).toBe(422);
    expect(Object.keys((await res.json()).errors).sort()).toEqual(["email", "student"]);
    expect(mail).not.toHaveBeenCalled();
  });
  it("quietly drops spam", async () => {
    expect((await send({ ...good, website: "http://spam" })).status).toBe(200);
    expect((await send({ ...good, elapsed: 100 })).status).toBe(200);
    expect(mail).not.toHaveBeenCalled();
  });
  it("never claims success when email fails or isn't set up", async () => {
    mail.mockResolvedValue(new Response("", { status: 500 }));
    expect((await send(good)).status).toBe(502);
    vi.stubEnv("RESEND_API_KEY", "");
    const res = await send(good);
    expect(res.status).toBe(503);
    expect((await res.json()).message).toContain("778-400-8570");
  });
  it("limits repeat requests and blocks other sites", async () => {
    const same = { "x-forwarded-for": "10.9.9.9" };
    for (let i = 0; i < 5; i++) expect((await send(good, same)).status).toBe(200);
    expect((await send(good, same)).status).toBe(429);
    expect((await send(good, { origin: "https://evil.example" })).status).toBe(403);
  });
  it("rejects malformed bodies", async () => { expect((await send([1])).status).toBe(400); });
});
