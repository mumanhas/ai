import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import net from "node:net";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let server: ChildProcess | undefined;
let baseUrl: string;

function getFreePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      if (!address || typeof address === "string") {
        probe.close();
        reject(new Error("Não foi possível obter uma porta livre."));
        return;
      }
      const { port } = address;
      probe.close((error) => {
        if (error) reject(error);
        else resolve(port);
      });
    });
  });
}

async function waitForServer(url: string, timeoutMs = 30_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (server && (server.exitCode !== null || server.signalCode !== null)) {
      throw new Error("O servidor encerrou antes de responder.");
    }

    try {
      const response = await fetch(url);
      if (response.ok) {
        await response.body?.cancel();
        return;
      }
      await response.body?.cancel();
    } catch {
      // O servidor ainda está iniciando.
    }

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  throw new Error(`O servidor não respondeu em ${timeoutMs} ms.`);
}

async function stopServer(): Promise<void> {
  if (!server || server.exitCode !== null || server.signalCode !== null) {
    return;
  }

  const exited = once(server, "exit");
  const forceKill = setTimeout(() => server?.kill("SIGKILL"), 5_000);
  forceKill.unref();

  server.kill("SIGTERM");
  try {
    await exited;
  } finally {
    clearTimeout(forceKill);
  }
}

beforeAll(async () => {
  const port = await getFreePort();
  baseUrl = `http://127.0.0.1:${port}`;

  const nextBin = path.join(
    process.cwd(),
    "node_modules",
    "next",
    "dist",
    "bin",
    "next",
  );

  server = spawn(
    process.execPath,
    [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
    { stdio: "ignore" },
  );

  await waitForServer(baseUrl);
});

afterAll(async () => {
  await stopServer();
});

describe("Home", () => {
  it('retorna 200 com o texto "Em Construção"', async () => {
    const response = await fetch(baseUrl);
    const html = await response.text();

    expect(response.status).toBe(200);
    expect(html).toMatch(/Em Construção/i);
  });

  it("retorna 404 para um endereço inexistente", async () => {
    const response = await fetch(`${baseUrl}/endereco-inexistente`);
    await response.body?.cancel();

    expect(response.status).toBe(404);
  });
});
