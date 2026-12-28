import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import process from "node:process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, "..", "bin", "ares-mcp.mjs");

/**
 * Spawn `bin/ares-mcp.mjs` with optional stdin lines and collect stdout, stderr, and exit code.
 * @param {{ args?: string[], env?: Record<string, string | undefined>, stdinLines?: string[] }} opts
 * @returns {Promise<{ code: number | null, stdout: string, stderr: string }>}
 */
function runCli(opts = {}) {
  const args = opts.args || [];
  const childEnv = { ...process.env };
  delete childEnv.ARES_API_KEY;
  delete childEnv.ARES_MCP_URL;
  if (opts.env) {
    for (const [k, v] of Object.entries(opts.env)) {
      if (v === undefined) delete childEnv[k];
      else childEnv[k] = v;
    }
  }

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI_PATH, ...args], {
      env: childEnv,
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      resolve({ code, stdout, stderr });
    });

    if (opts.stdinLines && opts.stdinLines.length > 0) {
      child.stdin.write(`${opts.stdinLines.join("\n")}\n`);
    }
    child.stdin.end();
  });
}

/**
 * Start an ephemeral local mock ARES Streamable HTTP MCP server.
 */
async function startMockMcpServer() {
  /** @type {Array<{ method: string, headers: http.IncomingHttpHeaders, body: any }>} */
  const recorded = [];
  const issuedSessionId = "ares-sess-test-20260001";

  const server = http.createServer((req, res) => {
    let raw = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      raw += chunk;
    });
    req.on("end", () => {
      let body = null;
      try {
        body = JSON.parse(raw);
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ detail: "Invalid JSON" }));
        return;
      }

      recorded.push({
        method: req.method || "POST",
        headers: req.headers,
        body,
      });

      const auth = req.headers.authorization || "";
      if (auth !== "Bearer ares_sub_test_valid_key") {
        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: body?.id ?? null,
            error: { code: -32001, message: "Invalid API key" },
          }),
        );
        return;
      }

      // JSON-RPC notification (no id) -> HTTP 202 empty body
      if (!Object.prototype.hasOwnProperty.call(body, "id")) {
        res.writeHead(202, { "Mcp-Session-Id": issuedSessionId });
        res.end();
        return;
      }

      if (body.method === "initialize") {
        res.writeHead(200, {
          "Content-Type": "application/json",
          "Mcp-Session-Id": issuedSessionId,
        });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: body.id,
            result: {
              protocolVersion: "2025-03-26",
              capabilities: { tools: {} },
              serverInfo: { name: "ares-mcp-server", version: "1.0.0" },
            },
          }),
        );
        return;
      }

      if (body.method === "tools/list") {
        res.writeHead(200, {
          "Content-Type": "application/json",
          "Mcp-Session-Id": issuedSessionId,
        });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            id: body.id,
            result: {
              tools: [
                { name: "ares_get_account", description: "Get Ares Pro USD balance" },
                { name: "ares_buy_sms_number", description: "Buy SMS number on auto route" },
              ],
            },
          }),
        );
        return;
      }

      if (body.method === "tools/call") {
        res.writeHead(200, {
          "Content-Type": "application/json",
          "Mcp-Session-Id": issuedSessionId,
        });
        res.end(
          JSON.stringify(
            {
              jsonrpc: "2.0",
              id: body.id,
              result: {
                content: [
                  {
                    type: "text",
                    text: JSON.stringify({
                      ok: true,
                      tool: body.params?.name,
                      route: "auto",
                      session_echo: req.headers["mcp-session-id"] || null,
                    }),
                  },
                ],
              },
            },
            null,
            2, // Intentionally multi-line pretty JSON to verify single-line stdout compaction
          ),
        );
        return;
      }

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          jsonrpc: "2.0",
          id: body.id,
          error: { code: -32601, message: `Method not found: ${body.method}` },
        }),
      );
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  const url = `http://127.0.0.1:${port}/api/v1/mcp`;

  return {
    url,
    issuedSessionId,
    recorded,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

test("1. --version and --help print expected output and exit 0", async () => {
  const ver = await runCli({ args: ["--version"] });
  assert.equal(ver.code, 0);
  assert.match(ver.stdout.trim(), /ares-mcp 1\.0\.0/);
  assert.equal(ver.stderr, "");

  const help = await runCli({ args: ["--help"] });
  assert.equal(help.code, 0);
  assert.match(help.stdout, /--api-key/);
  assert.match(help.stdout, /--self-test/);
  assert.match(help.stdout, /ARES_API_KEY/);
  assert.equal(help.stderr, "");
});

test("2. initialize + Mcp-Session-Id persistence on subsequent tools/list & tools/call", async (t) => {
  const mock = await startMockMcpServer();
  t.after(async () => {
    await mock.close();
  });

  const stdinLines = [
    JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: { protocolVersion: "2025-03-26", capabilities: {} },
    }),
    JSON.stringify({
      jsonrpc: "2.0",
      id: 2,
      method: "tools/list",
      params: {},
    }),
    JSON.stringify({
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "ares_get_account", arguments: {} },
    }),
  ];

  const res = await runCli({
    env: {
      ARES_API_KEY: "ares_sub_test_valid_key",
      ARES_MCP_URL: mock.url,
    },
    stdinLines,
  });

  assert.equal(res.code, 0);
  assert.equal(res.stderr, "");

  const outLines = res.stdout.trim().split("\n");
  assert.equal(outLines.length, 3);

  const parsedLines = outLines.map((line) => JSON.parse(line));
  assert.equal(parsedLines[0].id, 1);
  assert.equal(parsedLines[0].result.serverInfo.name, "ares-mcp-server");

  assert.equal(parsedLines[1].id, 2);
  assert.equal(parsedLines[1].result.tools.length, 2);

  assert.equal(parsedLines[2].id, 3);
  const callPayload = JSON.parse(parsedLines[2].result.content[0].text);
  assert.equal(callPayload.ok, true);
  assert.equal(callPayload.session_echo, mock.issuedSessionId);

  assert.equal(mock.recorded.length, 3);
  assert.equal(mock.recorded[0].headers.authorization, "Bearer ares_sub_test_valid_key");
  assert.equal(mock.recorded[0].headers["mcp-session-id"], undefined);
  assert.equal(mock.recorded[1].headers["mcp-session-id"], mock.issuedSessionId);
  assert.equal(mock.recorded[2].headers["mcp-session-id"], mock.issuedSessionId);
});

test("3. Notification handling (HTTP 202 empty body -> zero stdout lines)", async (t) => {
  const mock = await startMockMcpServer();
  t.after(async () => {
    await mock.close();
  });

  const res = await runCli({
    args: ["--api-key", "ares_sub_test_valid_key", "--url", mock.url],
    stdinLines: [
      JSON.stringify({
        jsonrpc: "2.0",
        method: "notifications/initialized",
        params: {},
      }),
    ],
  });

  assert.equal(res.code, 0);
  assert.equal(res.stdout, "");
  assert.equal(res.stderr, "");
  assert.equal(mock.recorded.length, 1);
  assert.equal(mock.recorded[0].body.method, "notifications/initialized");
});

test("4. Missing ARES_API_KEY emits clean JSON-RPC -32001 error for requests and ignores notifications", async () => {
  const res = await runCli({
    stdinLines: [
      JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
      JSON.stringify({ jsonrpc: "2.0", id: 42, method: "initialize", params: {} }),
    ],
  });

  assert.equal(res.code, 0);
  const outLines = res.stdout.trim().split("\n");
  assert.equal(outLines.length, 1);

  const errResp = JSON.parse(outLines[0]);
  assert.equal(errResp.jsonrpc, "2.0");
  assert.equal(errResp.id, 42);
  assert.equal(errResp.error.code, -32001);
  assert.match(errResp.error.message, /ARES_API_KEY is not set/);
  assert.match(res.stderr, /ARES_API_KEY is not set/);
});

test("5. --self-test returns exit code 0 on valid credentials and exit code 1 on failure", async (t) => {
  const mock = await startMockMcpServer();
  t.after(async () => {
    await mock.close();
  });

  // Success case via CLI flags
  const okRun = await runCli({
    args: ["--self-test", "--api-key", "ares_sub_test_valid_key", "--url", mock.url],
  });
  assert.equal(okRun.code, 0);
  assert.match(okRun.stdout, /ARES MCP self-test OK/);
  assert.match(okRun.stdout, /2 tools available/);
  assert.match(okRun.stdout, new RegExp(mock.issuedSessionId));

  // Failure case 1: missing API key
  const noKeyRun = await runCli({
    args: ["--self-test", "--url", mock.url],
  });
  assert.equal(noKeyRun.code, 1);
  assert.match(noKeyRun.stdout, /ARES MCP self-test FAILED/);

  // Failure case 2: invalid API key (HTTP 401)
  const badKeyRun = await runCli({
    args: ["--self-test", "--api-key", "ares_sub_wrong_key", "--url", mock.url],
  });
  assert.equal(badKeyRun.code, 1);
  assert.match(badKeyRun.stdout, /ARES MCP self-test FAILED/);
});
