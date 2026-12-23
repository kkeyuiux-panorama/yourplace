import "server-only";
import { createHash } from "node:crypto";

const WINDOW = 600; // seconds
const memory = new Map<string, { count: number; resets: number }>();

/** Counts attempts per visitor. Addresses are hashed, so no raw IP is stored. */
export async function allowRequest(kind: string, ip: string, limit = 5): Promise<boolean> {
  const key = `form:${kind}:${createHash("sha256").update(ip).digest("hex").slice(0, 24)}`;
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
  if (url && token) {
    try {
      const res = await fetch(`${url}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify([["INCR", key], ["EXPIRE", key, WINDOW, "NX"]]),
        cache: "no-store",
        signal: AbortSignal.timeout(2000),
      });
      const [{ result }] = (await res.json()) as [{ result: number }];
      return result <= limit;
    } catch {
      console.error("Rate limit store unavailable, using memory");
    }
  }
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resets < now) memory.delete(k);
  const entry = memory.get(key);
  if (!entry || entry.resets < now) {
    memory.set(key, { count: 1, resets: now + WINDOW * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}
