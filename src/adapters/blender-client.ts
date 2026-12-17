/**
 * Minimal client for the Blender MCP addon socket (`mcp-for-blender`).
 *
 * The addon listens on localhost:9876 (env BLENDER_HOST / BLENDER_PORT,
 * same defaults as the OpenCode blender server config) and speaks one
 * JSON object per message: request `{type, params}`, response is a
 * single JSON document. We only use `execute_code`, which runs Python
 * on Blender's main thread and returns captured stdout.
 *
 * Blender must be running with its MCP addon server started; there is
 * no headless fallback here because the live-bridge adapter edits the
 * scene the user sees in the GUI.
 */

import net from "node:net";

const TIMEOUT_MS = 180_000;

function host(): string {
  return process.env.BLENDER_HOST ?? "127.0.0.1";
}

function port(): number {
  return Number(process.env.BLENDER_PORT ?? "9876");
}

/** Run Python in the live Blender instance; resolves with captured stdout. */
export function executeBlenderCode(code: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: host(), port: port() });
    let buffer = "";
    let settled = false;

    const fail = (err: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.destroy();
      reject(err);
    };

    const timer = setTimeout(() => {
      fail(
        new Error(
          `Blender addon timed out after ${TIMEOUT_MS / 1000}s (${host()}:${port()}). ` +
            `Is Blender running with its MCP server started?`,
        ),
      );
    }, TIMEOUT_MS);

    socket.on("error", (err) => {
      fail(
        new Error(
          `Cannot connect to Blender addon at ${host()}:${port()}: ${err.message}. ` +
            `Start the Blender GUI and start its MCP server first.`,
        ),
      );
    });

    socket.on("connect", () => {
      socket.write(JSON.stringify({ type: "execute_code", params: { code } }));
    });

    socket.on("data", (chunk: Buffer) => {
      buffer += chunk.toString("utf-8");
      let parsed: unknown;
      try {
        parsed = JSON.parse(buffer);
      } catch {
        return; // incomplete response, keep buffering
      }
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      socket.destroy();
      const resp = parsed as { result?: unknown; status?: string; message?: string };
      if (resp.status === "error") {
        reject(new Error(`Blender execute_code failed: ${resp.message ?? "unknown error"}`));
      } else {
        // Addon wraps handlers as {status:"success", result:{executed,result:"<stdout>"}}.
        const inner = resp.result as { result?: unknown } | string | undefined;
        const stdout = typeof inner === "string" ? inner : typeof inner?.result === "string" ? inner.result : "";
        resolve(stdout);
      }
    });
  });
}

/**
 * Run Python that prints one `MVE_RESULT:<json>` line and return the
 * parsed payload. Scripts in blender.ts use this convention so stdout
 * noise from Blender ops cannot corrupt the result.
 */
export async function executeBlenderJson<T>(code: string): Promise<T> {
  const out = await executeBlenderCode(code);
  const line = out
    .split("\n")
    .filter((l) => l.startsWith("MVE_RESULT:"))
    .pop();
  if (!line) {
    throw new Error(`Blender script produced no MVE_RESULT line. stdout was: ${out.slice(0, 500)}`);
  }
  return JSON.parse(line.slice("MVE_RESULT:".length)) as T;
}
