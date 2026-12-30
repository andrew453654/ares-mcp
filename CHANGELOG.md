# Changelog

Changes to the hosted server that affect MCP clients, and to the files in this repository.

## 1.0.1 (2026-12-30)

- Two new tools: `ares_create_topup_invoice` makes a payment link for topping up the balance, and `ares_check_topup` checks whether it was paid. The server now has 17 tools.
- Routes have the same names in the tools as on the website.
- The registry entry has the ARES logo.
- Chinese README and guides for Cherry Studio, Kimi Code CLI, Qwen Code and Trae.

## 1.0.0 (2026-12-24)

- Published in the [official MCP Registry](https://registry.modelcontextprotocol.io/?q=com.ares-sms%2Fares) as `com.ares-sms/ares`.
- 15 tools for SMS numbers, temporary email and reputation checks.
- The tool list can be read without an API key. Tool calls still need one.
- Local bridge `bin/ares-mcp.mjs` for clients that only run local servers.
