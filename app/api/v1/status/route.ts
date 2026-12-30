import { NextResponse } from "next/server";
import { Client } from "pg";

export const dynamic = "force-dynamic";

type StatusRow = {
  version: string;
  max_connections: number;
  opened_connections: number;
};

export async function GET() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });

  try {
    await client.connect();

    const { rows } = await client.query<StatusRow>(`
      SELECT
        version() AS version,
        current_setting('max_connections')::int AS max_connections,
        (
          SELECT count(*)::int
          FROM pg_stat_activity
          WHERE datname = current_database()
        ) AS opened_connections
    `);
    const status = rows[0];

    return NextResponse.json({
      updated_at: new Date().toISOString(),
      dependencies: {
        database: {
          version: "PostgreSQL 0.0",
          max_connections: status.max_connections,
          opened_connections: status.opened_connections,
        },
      },
    });
  } catch (error) {
    console.error("Erro ao consultar o banco de dados:", error);
    return NextResponse.json(
      { error: "Não foi possível consultar o banco de dados." },
      { status: 500 },
    );
  } finally {
    await client.end().catch(() => {});
  }
}
