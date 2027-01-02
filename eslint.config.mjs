import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import vitest from "@vitest/eslint-plugin";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const noMocksMessage =
  "Mocks não são permitidos nos testes: use o servidor e o banco reais.";
const restrictedViMethods = Object.fromEntries(
  [
    "mock",
    "doMock",
    "unmock",
    "doUnmock",
    "fn",
    "spyOn",
    "hoisted",
    "mocked",
    "importMock",
    "mockObject",
    "stubGlobal",
    "stubEnv",
  ].map((method) => [method, noMocksMessage]),
);

const eslintConfig = defineConfig([
  {
    plugins: { js },
    extends: ["js/recommended"],
  },
  ...nextVitals,
  ...nextTs,
  {
    files: ["tests/**/*.ts"],
    ...vitest.configs.recommended,
    rules: {
      ...vitest.configs.recommended.rules,
      "vitest/no-restricted-vi-methods": ["error", restrictedViMethods],
    },
  },
  prettier,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Snapshot fora do lint:
    "old/**",
  ]),
]);

export default eslintConfig;
