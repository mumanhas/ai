import { NextResponse } from "next/server";
import { Client, type ClientConfig } from "pg";

export const dynamic = "force-dynamic";

type StatusRow = {
  version: string;
  max_connections: number;
  opened_connections: number;
};

function getDatabaseConfig(): ClientConfig {
  const databaseUrl = process.env.DATABASE_URL;

  if (databaseUrl) {
    if (process.env.POSTGRES_SSL === "true") {
      return {
        connectionString: databaseUrl,
        ssl: { rejectUnauthorized: true },
      };
    }

    try {
      const url = new URL(databaseUrl);
      const sslmode = url.searchParams.get("sslmode");
      const isLocal = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);

      if (sslmode === "disable") {
        return { connectionString: databaseUrl, ssl: false };
      }

      if (!sslmode && !isLocal) {
        return {
          connectionString: databaseUrl,
          ssl: { rejectUnauthorized: true },
        };
      }
    } catch {
      // Deixa o driver interpretar a connection string.
    }

    return { connectionString: databaseUrl };
  }

  const config: ClientConfig = {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT) || 5432,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };

  if (process.env.POSTGRES_SSL === "true") {
    config.ssl = { rejectUnauthorized: true };
  }

  return config;
}

export async function GET() {
  const client = new Client(getDatabaseConfig());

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
          version: status.version,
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
