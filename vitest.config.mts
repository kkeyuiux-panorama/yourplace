import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({ resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)).replace(/\/$/, ""), "server-only": fileURLToPath(new URL("./tests/empty.ts", import.meta.url)) } } });
