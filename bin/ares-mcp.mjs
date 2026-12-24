#!/usr/bin/env node
/**
 * ares-mcp — Official Zero-Dependency ARES Model Context Protocol (MCP) Stdio Bridge.
 *
 * Bridges newline-delimited JSON-RPC 2.0 over stdin/stdout (Claude Desktop, Cursor,
 * Windsurf, Cline, OpenAI Agents, LangChain) to the remote ARES Streamable HTTP MCP
 * endpoint (`https://ares-sms.com/api/v1/mcp` by default).
 *
 * Runtime requirements: Node.js >= 18.0.0 (zero external npm dependencies).
 */

import process from "node:process";
import readline from "node:readline";

const PKG_NAME = "ares-mcp";
const PKG_VERSION = "1.0.0";
const DEFAULT_MCP_URL = "https://ares-sms.com/api/v1/mcp";
const DEFAULT_TIMEOUT_MS = 45_000;

/**
 * Parse CLI arguments without external dependencies.
 * @param {string[]} argv
 */
function parseCliArgs(argv) {
  let apiKey = (process.env.ARES_API_KEY || "").trim();
  let mcpUrl = (process.env.ARES_MCP_URL || "").trim() || DEFAULT_MCP_URL;
  let timeoutMs = Number(process.env.ARES_MCP_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;
  let showHelp = false;
  let showVersion = false;
  let selfTest = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      showHelp = true;
    } else if (arg === "--version" || arg === "-v") {
      showVersion = true;
    } else if (arg === "--self-test") {
      selfTest = true;
    } else if (arg === "--api-key" && i + 1 < argv.length) {
      apiKey = String(argv[i + 1] || "").trim();
      i += 1;
    } else if (arg.startsWith("--api-key=")) {
      apiKey = arg.slice("--api-key=".length).trim();
    } else if (arg === "--url" && i + 1 < argv.length) {
      const candidate = String(argv[i + 1] || "").trim();
      if (candidate) mcpUrl = candidate;
      i += 1;
    } else if (arg.startsWith("--url=")) {
      const candidate = arg.slice("--url=".length).trim();
      if (candidate) mcpUrl = candidate;
    } else if (arg === "--timeout-ms" && i + 1 < argv.length) {
      const parsed = Number(argv[i + 1]);
      if (Number.isFinite(parsed) && parsed > 0) timeoutMs = parsed;
      i += 1;
    } else if (arg.startsWith("--timeout-ms=")) {
      const parsed = Number(arg.slice("--timeout-ms=".length));
      if (Number.isFinite(parsed) && parsed > 0) timeoutMs = parsed;
    }
  }

  return {
    apiKey,
    mcpUrl,
    timeoutMs,
    showHelp,
    showVersion,
    selfTest,
  };
}

/**
 * Write diagnostic text strictly to stderr (never pollutes JSON-RPC stdout).
 * @param {string} msg
 */
function logStderr(msg) {
  process.stderr.write(`[${PKG_NAME}] ${msg}\n`);
}

/**
 * Write a single compact JSON-RPC message line to stdout and wait for pipe flush.
 * @param {unknown} payload
 * @returns {Promise<void>}
 */
function writeStdoutJson(payload) {
  const line = `${JSON.stringify(payload)}\n`;
  return new Promise((resolve) => {
    const flushed = process.stdout.write(line, "utf8", () => resolve());
    if (!flushed) {
      process.stdout.once("drain", resolve);
    }
  });
}

function printHelp() {
  const text = [
    `${PKG_NAME} v${PKG_VERSION} — Official ARES MCP Stdio Bridge (Node.js 18+, zero dependencies)`,
    "",
    "USAGE:",
    "  node ares-mcp.mjs [--api-key <key>] [--url <mcp_endpoint>]",
    "  node ares-mcp.mjs --self-test",
    "",
    "OPTIONS:",
    "  --api-key <key>      ARES API key (ares_sub_... recommended, or ares_live_...)",
    `  --url <url>          Remote ARES MCP URL (default: ${DEFAULT_MCP_URL})`,
    "  --timeout-ms <ms>    Per-request HTTP timeout in milliseconds (default: 45000)",
    "  --self-test          Verify connectivity via initialize + tools/list and exit 0/1",
    "  -v, --version        Print package version and exit",
    "  -h, --help           Show this help message and exit",
    "",
    "ENVIRONMENT VARIABLES:",
    "  ARES_API_KEY         Subscriber API key or scoped sub-key (ares_sub_...)",
    `  ARES_MCP_URL         Override MCP HTTP endpoint (default: ${DEFAULT_MCP_URL})`,
    "",
  ].join("\n");
  process.stdout.write(text);
}

/**
 * Determine whether a JSON-RPC object is a Request carrying an `id` (vs a Notification).
 * @param {unknown} obj
 * @returns {boolean}
 */
function isRequestWithId(obj) {
  return Boolean(
    obj &&
      typeof obj === "object" &&
      !Array.isArray(obj) &&
      Object.prototype.hasOwnProperty.call(obj, "id") &&
      obj.id !== undefined,
  );
}

/**
 * Build a JSON-RPC 2.0 error envelope.
 * @param {string | number | null} id
 * @param {number} code
 * @param {string} message
 */
function makeRpcError(id, code, message) {
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error: {
      code,
      message,
    },
  };
}

/**
 * Extract JSON-RPC payloads from a `text/event-stream` response body.
 * @param {string} sseText
 * @returns {unknown[]}
 */
function parseSseMessages(sseText) {
  const messages = [];
  const blocks = sseText.split(/\r?\n\r?\n/);
  for (const block of blocks) {
    const dataLines = [];
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length > 0) {
      const joined = dataLines.join("\n").trim();
      if (joined) {
        try {
          messages.push(JSON.parse(joined));
        } catch {
          // Ignore non-JSON keepalive comments/frames
        }
      }
    }
  }
  return messages;
}

/**
 * Run `--self-test` against `mcpUrl` (`initialize` + `tools/list`) with exit code 0/1.
 * @param {{ apiKey: string, mcpUrl: string, timeoutMs: number }} cfg
 * @returns {Promise<number>}
 */
async function runSelfTest(cfg) {
  if (!cfg.apiKey) {
    process.stdout.write(
      "ARES MCP self-test FAILED: ARES_API_KEY is missing. Pass --api-key <ares_sub_...> or set ARES_API_KEY.\n",
    );
    return 1;
  }

  let sessionId = null;
  const makeHeaders = () => {
    /** @type {Record<string, string>} */
    const hdrs = {
      Authorization: `Bearer ${cfg.apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": `${PKG_NAME}/${PKG_VERSION}`,
    };
    if (sessionId) {
      hdrs["Mcp-Session-Id"] = sessionId;
    }
    return hdrs;
  };

  try {
    const initRes = await fetch(cfg.mcpUrl, {
      method: "POST",
      headers: makeHeaders(),
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: PKG_NAME, version: PKG_VERSION },
        },
      }),
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });

    const sid = initRes.headers.get("mcp-session-id");
    if (sid && sid.trim()) {
      sessionId = sid.trim();
    }

    const initText = await initRes.text();
    if (!initRes.ok) {
      process.stdout.write(
        `ARES MCP self-test FAILED: initialize returned HTTP ${initRes.status} (${initText.slice(0, 200)})\n`,
      );
      return 1;
    }

    const initJson = JSON.parse(initText);
    if (initJson.error || !initJson.result) {
      const reason = initJson.error?.message || "missing initialize result";
      process.stdout.write(`ARES MCP self-test FAILED: initialize RPC error (${reason})\n`);
      return 1;
    }

    const toolsRes = await fetch(cfg.mcpUrl, {
      method: "POST",
      headers: makeHeaders(),
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
        params: {},
      }),
      signal: AbortSignal.timeout(cfg.timeoutMs),
    });

    const toolsText = await toolsRes.text();
    if (!toolsRes.ok) {
      process.stdout.write(
        `ARES MCP self-test FAILED: tools/list returned HTTP ${toolsRes.status} (${toolsText.slice(0, 200)})\n`,
      );
      return 1;
    }

    const toolsJson = JSON.parse(toolsText);
    const tools = toolsJson?.result?.tools;
    if (toolsJson.error || !Array.isArray(tools)) {
      const reason = toolsJson.error?.message || "invalid tools/list payload";
      process.stdout.write(`ARES MCP self-test FAILED: tools/list RPC error (${reason})\n`);
      return 1;
    }

    const serverInfo = initJson.result.serverInfo || {};
    const srvLabel = `${serverInfo.name || "ares-mcp-server"}@${serverInfo.version || "1.0.0"}`;
    process.stdout.write(
      `ARES MCP self-test OK: connected to ${cfg.mcpUrl} (${srvLabel}, ${tools.length} tools available, session=${sessionId || "stateless"})\n`,
    );
    return 0;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    process.stdout.write(`ARES MCP self-test FAILED: ${msg}\n`);
    return 1;
  }
}

/**
 * Run the stdio JSON-RPC 2.0 MCP bridge loop.
 * @param {{ apiKey: string, mcpUrl: string, timeoutMs: number }} cfg
 */
function startStdioBridge(cfg) {
  /** @type {string | null} */
  let sessionId = null;
  let warnedMissingKey = false;

  /**
   * Process a single newline-delimited JSON-RPC message from stdin.
   * @param {string} trimmedLine
   */
  async function handleJsonRpcLine(trimmedLine) {
    let parsed;
    try {
      parsed = JSON.parse(trimmedLine);
    } catch {
      logStderr("Malformed JSON received on stdin; returning -32700 Parse error.");
      await writeStdoutJson(makeRpcError(null, -32700, "Parse error: invalid JSON"));
      return;
    }

    const isBatch = Array.isArray(parsed);
    const requestItems = isBatch
      ? parsed.filter(isRequestWithId)
      : isRequestWithId(parsed)
        ? [parsed]
        : [];
    const expectsResponse = requestItems.length > 0;

    if (!cfg.apiKey) {
      if (!warnedMissingKey) {
        warnedMissingKey = true;
        logStderr(
          "ARES_API_KEY is not set. Pass --api-key <ares_sub_...> or configure ARES_API_KEY in env.",
        );
      }
      if (!expectsResponse) {
        return;
      }
      const missingMsg =
        "ARES_API_KEY is not set. Set ARES_API_KEY in your MCP server env config or pass --api-key <ares_sub_...>.";
      if (isBatch) {
        await writeStdoutJson(requestItems.map((item) => makeRpcError(item.id, -32001, missingMsg)));
      } else {
        await writeStdoutJson(makeRpcError(parsed.id, -32001, missingMsg));
      }
      return;
    }

    /** @type {Record<string, string>} */
    const headers = {
      Authorization: `Bearer ${cfg.apiKey}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": `${PKG_NAME}/${PKG_VERSION}`,
    };
    if (sessionId) {
      headers["Mcp-Session-Id"] = sessionId;
    }

    let res;
    let rawBody = "";
    try {
      res = await fetch(cfg.mcpUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(parsed),
        signal: AbortSignal.timeout(cfg.timeoutMs),
      });

      const returnedSid = res.headers.get("mcp-session-id");
      if (returnedSid && returnedSid.trim()) {
        sessionId = returnedSid.trim();
      }

      rawBody = (await res.text()).trim();
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      logStderr(`HTTP transport error contacting ${cfg.mcpUrl}: ${detail}`);
      if (expectsResponse) {
        if (isBatch) {
          await writeStdoutJson(
            requestItems.map((item) =>
              makeRpcError(item.id, -32002, `ARES MCP network error: ${detail}`),
            ),
          );
        } else {
          await writeStdoutJson(makeRpcError(parsed.id, -32002, `ARES MCP network error: ${detail}`));
        }
      }
      return;
    }

    // Notifications or HTTP 202/204 empty responses emit zero stdout lines.
    if (!expectsResponse || res.status === 202 || res.status === 204) {
      return;
    }

    if (!rawBody) {
      if (!res.ok) {
        const errCode = res.status === 401 || res.status === 403 ? -32001 : -32000;
        const msg = `ARES MCP HTTP ${res.status}`;
        if (isBatch) {
          await writeStdoutJson(requestItems.map((item) => makeRpcError(item.id, errCode, msg)));
        } else {
          await writeStdoutJson(makeRpcError(parsed.id, errCode, msg));
        }
      }
      return;
    }

    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    if (contentType.includes("text/event-stream")) {
      const ssePayloads = parseSseMessages(rawBody);
      for (const item of ssePayloads) {
        await writeStdoutJson(item);
      }
      return;
    }

    try {
      const decoded = JSON.parse(rawBody);
      const isValidRpcObject =
        decoded &&
        typeof decoded === "object" &&
        !Array.isArray(decoded) &&
        decoded.jsonrpc === "2.0";
      const isValidRpcBatch = Array.isArray(decoded);

      if (isValidRpcObject) {
        if (decoded.id === null && !isBatch && parsed.id !== undefined) {
          decoded.id = parsed.id;
        }
        await writeStdoutJson(decoded);
        return;
      }
      if (isValidRpcBatch) {
        if (decoded.length > 0) {
          await writeStdoutJson(decoded);
        }
        return;
      }

      // Non-JSON-RPC JSON error (e.g., FastAPI {"detail": ...})
      const errCode = res.status === 401 || res.status === 403 ? -32001 : -32000;
      const detail =
        typeof decoded?.detail === "string"
          ? decoded.detail
          : decoded?.detail?.message || decoded?.detail?.code || `HTTP ${res.status}`;
      if (isBatch) {
        await writeStdoutJson(
          requestItems.map((item) => makeRpcError(item.id, errCode, `ARES MCP error: ${detail}`)),
        );
      } else {
        await writeStdoutJson(makeRpcError(parsed.id, errCode, `ARES MCP error: ${detail}`));
      }
    } catch {
      logStderr(`Non-JSON response from ${cfg.mcpUrl} (HTTP ${res.status})`);
      const errCode = res.status === 401 || res.status === 403 ? -32001 : -32000;
      const snippet = rawBody.slice(0, 160).replace(/\s+/g, " ");
      if (isBatch) {
        await writeStdoutJson(
          requestItems.map((item) =>
            makeRpcError(item.id, errCode, `ARES MCP HTTP ${res.status}: ${snippet}`),
          ),
        );
      } else {
        await writeStdoutJson(
          makeRpcError(parsed.id, errCode, `ARES MCP HTTP ${res.status}: ${snippet}`),
        );
      }
    }
  }

  process.stdin.setEncoding("utf8");
  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
    terminal: false,
  });

  let queue = Promise.resolve();

  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    queue = queue
      .then(() => handleJsonRpcLine(trimmed))
      .catch((err) => {
        const detail = err instanceof Error ? err.message : String(err);
        logStderr(`Unexpected bridge error: ${detail}`);
      });
  });

  rl.on("close", () => {
    queue.finally(() => {
      setImmediate(() => {
        process.exit(0);
      });
    });
  });
}

async function main() {
  const cfg = parseCliArgs(process.argv.slice(2));

  if (cfg.showVersion) {
    process.stdout.write(`${PKG_NAME} ${PKG_VERSION}\n`);
    process.exit(0);
  }

  if (cfg.showHelp) {
    printHelp();
    process.exit(0);
  }

  if (cfg.selfTest) {
    const code = await runSelfTest(cfg);
    process.exit(code);
  }

  startStdioBridge(cfg);
}

main().catch((err) => {
  logStderr(`Fatal startup error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
