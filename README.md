<p align="center">
  <a href="https://ares-sms.com/en/mcp-ai-agents"><img src="assets/banner.png" alt="ARES MCP server: an agent gets a US number, buys it and reads the Telegram code" width="100%"></a>
</p>

<h1 align="center">ARES MCP Server</h1>

<p align="center">Give an AI agent a phone number or a temporary email, and let it read the verification code itself.</p>

<p align="center">
  <a href="https://registry.modelcontextprotocol.io/?q=com.ares-sms%2Fares"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fregistry.modelcontextprotocol.io%2Fv0.1%2Fservers%2Fcom.ares-sms%252Fares%2Fversions%2Flatest&query=%24.server.version&label=MCP%20Registry&color=E03228" alt="MCP Registry version"></a>
  <a href="https://glama.ai/mcp/connectors/com.ares-sms/ares"><img src="https://img.shields.io/badge/Glama-listed-2b2b2b" alt="Listed on Glama"></a>
  <a href="https://mcpservers.org/servers/andrew453654/ares-mcp"><img src="https://mcpservers.org/badge.svg" alt="Listed on mcpservers.org"></a>
  <a href="https://github.com/andrew453654/ares-mcp/actions/workflows/ci.yml"><img src="https://github.com/andrew453654/ares-mcp/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2b2b2b" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://cursor.com/en/install-mcp?name=ares&config=eyJ1cmwiOiJodHRwczovL2FyZXMtc21zLmNvbS9hcGkvdjEvbWNwIiwiaGVhZGVycyI6eyJBdXRob3JpemF0aW9uIjoiQmVhcmVyIFlPVVJfQVJFU19LRVkifX0%3D"><img src="https://img.shields.io/badge/Install_in_Cursor-000000?style=for-the-badge&logo=cursor&logoColor=white" alt="Install in Cursor"></a>
  <a href="https://insiders.vscode.dev/redirect/mcp/install?name=ares&inputs=%5B%7B%22type%22%3A%22promptString%22%2C%22id%22%3A%22ares_api_key%22%2C%22description%22%3A%22ARES%20API%20key%22%2C%22password%22%3Atrue%7D%5D&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fares-sms.com%2Fapi%2Fv1%2Fmcp%22%2C%22headers%22%3A%7B%22Authorization%22%3A%22Bearer%20%24%7Binput%3Aares_api_key%7D%22%7D%7D"><img src="https://img.shields.io/badge/Install_in_VS_Code-0078D4?style=for-the-badge" alt="Install in VS Code"></a>
</p>

<p align="center">
  <a href="https://ares-sms.com">Website</a> ·
  <a href="https://ares-sms.com/api/v1/docs">API docs</a> ·
  <a href="docs/tools.md">Tool reference</a> ·
  <a href="docs/clients.md">All clients</a> ·
  <a href="https://t.me/arescontrol">Support</a>
</p>

<p align="center"><b>English</b> · <a href="README.ru.md">Русский</a> · <a href="README.zh-CN.md">简体中文</a></p>

ARES is a hosted [Model Context Protocol](https://modelcontextprotocol.io) server. There is nothing to install: add the address and your API key to your client.

- **SMS numbers.** Compare live prices and stock in 180+ countries, buy a one-time number or rent one for several days.
- **Temporary email.** Get a one-time address, or rent an inbox for 1 to 24 hours, and read codes and links from it.
- **Money back when no code comes.** An unused one-time order is refunded to your ARES balance when you cancel it or it times out.
- **Spending under control.** Give the agent its own key with a daily USD limit.
- **Reputation checks.** See the fraud risk and line type of a phone number or email.

## Demo

<p align="center"><img src="assets/demo-en.gif" alt="The agent compares prices, buys a US number for Amazon and reads the code from the SMS" width="100%"></p>

<p align="center"><sub>A replay of a real purchase made on December 30, 2026. The waiting time is cut and the number is partly hidden.</sub></p>

## Quick start

### 1. Get a key

Sign in at [ares-sms.com](https://ares-sms.com), open the Tools menu and create an API key. Top up the balance if the agent is going to buy something.

### 2. Connect your client

| Setting | Value |
| --- | --- |
| Address | `https://ares-sms.com/api/v1/mcp` |
| Transport | Streamable HTTP |
| Header | `Authorization: Bearer YOUR_ARES_KEY` |

<details open>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

</details>

<details>
<summary><b>Cursor</b></summary>

Use the install button above and replace `YOUR_ARES_KEY`, or add this to `~/.cursor/mcp.json`:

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

</details>

<details>
<summary><b>VS Code</b></summary>

Use the install button above, or add this to `.vscode/mcp.json`. VS Code asks for the key and stores it for you.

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

</details>

<details>
<summary><b>Claude Desktop</b></summary>

Claude Desktop runs ARES through the small local bridge in this repository. You need Node.js 18 or later and Git. Add this to `claude_desktop_config.json`:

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

</details>

<details>
<summary><b>Codex</b></summary>

```bash
export ARES_API_KEY="YOUR_ARES_KEY"
codex mcp add ares --url https://ares-sms.com/api/v1/mcp --bearer-token-env-var ARES_API_KEY
```

</details>

Windsurf, Cline, Roo Code, Gemini CLI, Zed, Cherry Studio, Kimi, Qwen and others: see [all clients](docs/clients.md).

### 3. Ask

> Get a US number for Telegram, not more than $1. Wait for the code and tell me what it is. If nothing arrives, cancel the order.

> Which countries have the cheapest Discord numbers in stock right now? Show five, don't buy anything.

> Get a temporary email for github.com and send me the confirmation link when it arrives.

> Is +1 415 555 2671 a mobile or a VoIP number, and how risky is it?

## How it works

```mermaid
sequenceDiagram
    participant You
    participant Agent
    participant ARES
    You->>Agent: Get a US number for Telegram, up to $1
    Agent->>ARES: ares_get_sms_offers
    ARES-->>Agent: Live prices and stock
    Agent->>ARES: ares_buy_sms_number with max_price
    ARES-->>Agent: Phone number and order ID
    loop Until the code arrives
        Agent->>ARES: ares_get_sms_order
    end
    alt Code received
        ARES-->>Agent: Code and full message
        Agent-->>You: Your code
    else No code
        Agent->>ARES: ares_manage_sms_order, cancel
        ARES-->>Agent: Refund to the ARES balance
    end
```

## Tools

You can see the tool list without a key. Every tool call needs one. Parameters are in the [tool reference](docs/tools.md).

| Tool | What it does | Can spend money |
| --- | --- | :---: |
| **SMS numbers** | | |
| `ares_list_sms_services` | Find a supported service | |
| `ares_list_sms_countries` | List countries for a service | |
| `ares_get_sms_offers` | Get live prices and stock | |
| `ares_get_sms_prefixes` | List area codes and prefixes | |
| `ares_buy_sms_number` | Buy or rent a number | Yes |
| `ares_get_sms_order` | Read the code and messages | |
| `ares_list_sms_orders` | List recent orders | |
| `ares_manage_sms_order` | Cancel, ask for another SMS, or finish an order | |
| **Email** | | |
| `ares_get_email_domains` | Get email domains and prices | |
| `ares_buy_email` | Get a one-time address | Yes |
| `ares_rent_multisite_email` | Rent an inbox for 1 to 24 hours | Yes |
| `ares_get_email_order` | Read the code or link from an inbox | |
| `ares_manage_email_order` | Cancel, reuse or extend an inbox | Yes |
| **Account and checks** | | |
| `ares_get_account` | See the balance and subscription status | |
| `ares_create_topup_invoice` | Get a payment link to top up the balance. You pay it yourself. | |
| `ares_check_topup` | Check whether the invoice was paid | |
| `ares_check_reputation` | Check the fraud risk and line type of a number or email | Yes |

## Give the agent a limited key

With Ares Pro you can create up to 5 sub-keys. Use one for every agent that works without your supervision, and keep your main key to yourself.

| Limit | What it does |
| --- | --- |
| Access | Read-only, or read and buy. A read-only key can't buy, cancel orders or run reputation checks. |
| Daily limit | The most the key can spend in a day, in USD |
| IP allowlist | Addresses the key works from |

You can also have the agent pass `max_price` to `ares_buy_sms_number`, which sets a price ceiling for each number.

More advice is in [SECURITY.md](SECURITY.md).

## Prices

You pay for each purchase from your ARES balance, in USD. `ares_get_sms_offers` and `ares_get_email_domains` return the current prices before you buy.

A regular key works without a subscription. Ares Pro costs $10 for 30 days and adds lower prices, sub-keys, a higher request limit and free daily reputation checks.

One-time orders that received no code are refunded in full to the ARES balance. Rentals are not refunded, because the number or inbox is reserved for you. See the [Terms of Service](https://ares-sms.com/api/terms?lang=en).

## Use it from code

Any MCP SDK works. [`examples/list_tools.py`](examples/list_tools.py) connects with the Python SDK and lists the tools without a key:

```bash
pip install "mcp>=1.10,<2"
python examples/list_tools.py
```

If you don't use MCP, there is a [REST API](https://ares-sms.com/api/v1/docs).

## Troubleshooting

| Problem | What to do |
| --- | --- |
| `401 Unauthorized` | Check that the header is `Authorization: Bearer YOUR_ARES_KEY` and that the key was not revoked. |
| `subkey_read_only` | The sub-key can only read. Create one with read and buy access. |
| `daily_spend_limit_exceeded` | The sub-key reached its daily limit. Wait until the next day (UTC) or create a sub-key with a higher limit. |
| `ip_not_allowed` | Create a sub-key that allows the IP address of the agent. |
| Tools don't appear | Restart the client. Some clients need a `type` field, see [all clients](docs/clients.md). |
| The local bridge doesn't start | Run `ARES_API_KEY=... npx -y github:andrew453654/ares-mcp --self-test`. |

Still stuck? [Open an issue](https://github.com/andrew453654/ares-mcp/issues/new/choose) or write to [@arescontrol](https://t.me/arescontrol) in Telegram.

## Acceptable use

Use the numbers and inboxes for accounts you are allowed to create, and follow the rules of the service you sign up for. Fraud, phishing and spam are forbidden by the [Terms of Service](https://ares-sms.com/api/terms?lang=en). ARES is not affiliated with the services named here.

## License

[MIT](LICENSE), for the files in this repository.
