# ARES MCP server

Give your AI agent a phone number or a temporary email, and let it read the verification code itself.

[ARES](https://ares-sms.com) is a hosted MCP server. There is nothing to install: add the address and your API key.

- **Address:** `https://ares-sms.com/api/v1/mcp` (Streamable HTTP)
- **Sign-in:** `Authorization: Bearer <your ARES API key>`
- **Docs:** https://ares-sms.com/api/v1/docs

## What an agent can do

- Compare live prices and stock for SMS verification numbers in 180+ countries.
- Buy a one-time number, or rent one for several days, and read the code when it arrives.
- Cancel an order that received no code and get the money back to the ARES balance.
- Get a one-time email address, or rent an inbox for 1 to 24 hours, and read codes and links from it.
- Check a phone number or email for fraud risk and line type.

You can see the tool list without a key. Every tool call needs one. Purchases are paid from your ARES balance in USD.

## Get a key

1. Sign in at [ares-sms.com](https://ares-sms.com).
2. Open the Tools menu and create an API key.
3. Top up the balance if the agent is going to buy numbers or email.

A regular key works without a subscription, with a lower request limit. With Ares Pro you can also create sub-keys for agents: read-only or read and buy, with a daily USD limit and an IP allowlist. **Give an autonomous agent a sub-key with a daily limit, not your main key.**

## Connect

**Claude Code**

```bash
claude mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

**Cursor, Windsurf and other clients with remote MCP support**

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

Some clients, such as Cline, also need `"type": "streamableHttp"`.

**Clients that only run local servers**

Download [`bin/ares-mcp.mjs`](bin/ares-mcp.mjs). It needs Node.js 18 or later and has no dependencies.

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

## Tools

| Tool | What it does | Can spend money |
| --- | --- | --- |
| `ares_get_account` | Balance and subscription status | No |
| `ares_list_sms_services` | Find a supported service | No |
| `ares_list_sms_countries` | Countries for a service | No |
| `ares_get_sms_offers` | Live prices and stock | No |
| `ares_get_sms_prefixes` | Area codes and prefixes | No |
| `ares_buy_sms_number` | Buy or rent a number | Yes |
| `ares_get_sms_order` | Read the code and messages | No |
| `ares_list_sms_orders` | Recent orders | No |
| `ares_manage_sms_order` | Cancel, ask for another SMS, or finish an order | No |
| `ares_get_email_domains` | Email domains and prices | No |
| `ares_buy_email` | Get a one-time inbox | Yes |
| `ares_rent_multisite_email` | Rent an inbox for 1 to 24 hours | Yes |
| `ares_get_email_order` | Read the code or link from an inbox | No |
| `ares_manage_email_order` | Cancel, reuse or extend an inbox | Yes |
| `ares_check_reputation` | Fraud risk and line type of a number or email | Yes |

## Example

> Get a US number for Telegram, not more than $1. Wait for the code and tell me what it is. If nothing arrives, cancel the order.

Use the numbers and inboxes for accounts you are allowed to create, and follow the rules of the service you sign up for.

## Support

Telegram: [@arescontrol](https://t.me/arescontrol)

## License

MIT, for the files in this repository.
