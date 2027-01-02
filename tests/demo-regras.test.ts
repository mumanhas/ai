import { describe, expect, it, vi } from "vitest";

const variavelNaoUsada = 1;

vi.mock("node:fs", () => ({}));

describe("Demonstração das regras", () => {
  it("tem um expect que nunca executa", () => {
    [].forEach(() => {
      expect(true).toBe(true);
    });
  });
});
