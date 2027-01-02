import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    expect: {
      requireAssertions: true,
    },
    include: ["tests/**/*.test.ts"],
    hookTimeout: 30_000,
    testTimeout: 10_000,
  },
});
