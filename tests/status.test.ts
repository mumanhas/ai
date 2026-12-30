import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNextServer, type RunningServer } from "./helpers/next-server";

let server: RunningServer;

beforeAll(async () => {
  server = await startNextServer();
});

afterAll(async () => {
  await server.stop();
});

describe("GET /api/v1/status", () => {
  it("retorna 200 com data atual e dados reais do banco", async () => {
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();

    const { rows } = await client.query<{
      version: string;
      max_connections: number;
    }>(`
      SELECT
        version() AS version,
        current_setting('max_connections')::int AS max_connections
    `);
    await client.end();

    const before = Date.now();
    const response = await fetch(`${server.baseUrl}/api/v1/status`);
    const body = await response.json();
    const after = Date.now();

    expect(response.status).toBe(200);

    const updatedAt = Date.parse(body.updated_at);
    expect(updatedAt).toBeGreaterThanOrEqual(before);
    expect(updatedAt).toBeLessThanOrEqual(after);

    const database = body.dependencies.database;
    expect(database.version).toBe(rows[0].version);
    expect(database.version).toMatch(/^PostgreSQL 19\.0/);
    expect(database.max_connections).toBe(rows[0].max_connections);
    expect(database.max_connections).toBeGreaterThan(0);
    expect(database.opened_connections).toBeGreaterThanOrEqual(1);
    expect(database.opened_connections).toBeLessThanOrEqual(
      database.max_connections,
    );
  });

  it("consulta a rota sem expect", async () => {
    const response = await fetch(`${server.baseUrl}/api/v1/status`);
    await response.body?.cancel();
  });
});
