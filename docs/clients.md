# Connect ARES to your client

Every client needs the same three things:

| Setting | Value |
| --- | --- |
| Address | `https://ares-sms.com/api/v1/mcp` |
| Transport | Streamable HTTP |
| Header | `Authorization: Bearer YOUR_ARES_KEY` |

Replace `YOUR_ARES_KEY` with a key from the Tools menu at [ares-sms.com](https://ares-sms.com). Don't commit a config file that has your key in it.

- [Claude Code](#claude-code)
- [Claude Desktop](#claude-desktop)
- [Cursor](#cursor)
- [VS Code](#vs-code)
- [Codex](#codex)
- [Gemini CLI](#gemini-cli)
- [Windsurf](#windsurf)
- [Cline](#cline)
- [Roo Code](#roo-code)
- [Zed](#zed)
- [LibreChat](#librechat)
- [Cherry Studio](#cherry-studio)
- [Kimi Code CLI](#kimi-code-cli)
- [Qwen Code](#qwen-code)
- [Trae](#trae)
- [Any other client](#any-other-client)
- [Local bridge](#local-bridge)

## Claude Code

```bash
claude mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

Add `--scope user` to use ARES in all your projects. Check the connection with `claude mcp list`.

## Claude Desktop

Use the [local bridge](#local-bridge). The config file is:

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

## Cursor

File: `~/.cursor/mcp.json`, or `.cursor/mcp.json` in a project.

```json
{
  "mcpServers": {
    "ares": {
      "url": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer YOUR_ARES_KEY" }
    }
  }
}
```

## VS Code

File: `.vscode/mcp.json`. VS Code asks for the key the first time.

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "ares_api_key",
      "description": "ARES API key",
      "password": true
    }
  ],
  "servers": {
    "ares": {
      "type": "http",
      "url": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer ${input:ares_api_key}" }
    }
  }
}
```

## Codex

```bash
export ARES_API_KEY="YOUR_ARES_KEY"
codex mcp add ares --url https://ares-sms.com/api/v1/mcp --bearer-token-env-var ARES_API_KEY
```

Or in `~/.codex/config.toml`:

```toml
[mcp_servers.ares]
url = "https://ares-sms.com/api/v1/mcp"
bearer_token_env_var = "ARES_API_KEY"
```

## Gemini CLI

File: `~/.gemini/settings.json`. Put `ARES_API_KEY=...` in `~/.gemini/.env`.

```json
{
  "mcpServers": {
    "ares": {
      "httpUrl": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer $ARES_API_KEY" }
    }
  }
}
```

## Windsurf

File: `~/.codeium/windsurf/mcp_config.json`. The address goes in `serverUrl`.

```json
{
  "mcpServers": {
    "ares": {
      "serverUrl": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer YOUR_ARES_KEY" }
    }
  }
}
```

## Cline

File: `cline_mcp_settings.json`, which you can open from the MCP Servers panel.

```json
{
  "mcpServers": {
    "ares": {
      "type": "streamableHttp",
      "url": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer YOUR_ARES_KEY" }
    }
  }
}
```

## Roo Code

File: `.roo/mcp.json`, or the global `mcp_settings.json`. The type is written with hyphens.

```json
{
  "mcpServers": {
    "ares": {
      "type": "streamable-http",
      "url": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer YOUR_ARES_KEY" }
    }
  }
}
```

## Zed

Add this to `settings.json`:

```json
{
  "context_servers": {
    "ares": {
      "url": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer YOUR_ARES_KEY" }
    }
  }
}
```

## LibreChat

Add this to `librechat.yaml`:

```yaml
mcpServers:
  ares:
    type: streamable-http
    url: https://ares-sms.com/api/v1/mcp
    headers:
      Authorization: "Bearer YOUR_ARES_KEY"
```

## Cherry Studio

In Settings, open MCP Servers, choose to add a server and import it from JSON:

```json
{
  "mcpServers": {
    "ares": {
      "type": "streamableHttp",
      "url": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer YOUR_ARES_KEY" }
    }
  }
}
```

## Kimi Code CLI

```bash
kimi mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

Check the connection with `kimi mcp test ares`.

## Qwen Code

```bash
qwen mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

## Trae

File: `.trae/mcp.json` in a project. Turn on project MCP in the Trae settings first.

```json
{
  "mcpServers": {
    "ares": {
      "url": "https://ares-sms.com/api/v1/mcp",
      "headers": { "Authorization": "Bearer YOUR_ARES_KEY" }
    }
  }
}
```

## Any other client

If the client supports remote MCP servers over Streamable HTTP with custom headers, use the address and header from the top of this page. If it can only start local servers, use the bridge below.

ARES does not support OAuth sign-in yet, so clients that connect only through OAuth will not work with the remote address.

## Local bridge

[`bin/ares-mcp.mjs`](../bin/ares-mcp.mjs) is a single file without dependencies. It passes messages between a local client and the ARES server. You need Node.js 18 or later.

**Run it from GitHub.** This also needs Git.

```json
{
  "mcpServers": {
    "ares": {
      "command": "npx",
      "args": ["-y", "github:andrew453654/ares-mcp"],
      "env": { "ARES_API_KEY": "YOUR_ARES_KEY" }
    }
  }
}
```

**Or download the file** and give its full path:

```json
{
  "mcpServers": {
    "ares": {
      "command": "node",
      "args": ["/full/path/to/ares-mcp.mjs"],
      "env": { "ARES_API_KEY": "YOUR_ARES_KEY" }
    }
  }
}
```

Check the connection:

```bash
ARES_API_KEY="YOUR_ARES_KEY" npx -y github:andrew453654/ares-mcp --self-test
```

The package is not on npm, so use the `github:` address exactly as shown.
