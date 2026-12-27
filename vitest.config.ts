import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { alias: { "@": path.resolve("src"), "@registry": path.resolve("registry") } },
  // The export tests compile a lot of code, which can take a while on a busy machine.
  test: { include: ["tests/**/*.test.{ts,tsx}"], testTimeout: 30_000 },
});
