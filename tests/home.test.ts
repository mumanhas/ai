import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNextServer, type RunningServer } from "./helpers/next-server";

let server: RunningServer;

beforeAll(async () => {
  server = await startNextServer();
});

afterAll(async () => {
  await server.stop();
});

describe("Home", () => {
  it('retorna 200 com o texto "Em Construção"', async () => {
    const response = await fetch(server.baseUrl);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/Em Construção/i);
  });

  it("retorna 404 para um endereço inexistente", async () => {
    const response = await fetch(`${server.baseUrl}/endereco-inexistente`);
    await response.body?.cancel();

    expect(response.status).toBe(404);
  });
});
