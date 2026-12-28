# Security

## Report a vulnerability

Write to [@arescontrol](https://t.me/arescontrol) in Telegram. Please do not open a public issue for a vulnerability.

Include the steps to reproduce it and what an attacker could do with it. Do not test on other people's accounts or orders.

## If an API key leaks

1. Open [ares-sms.com](https://ares-sms.com), go to the Tools menu and revoke the key.
2. Create a new one and update your MCP client.
3. Check recent orders for purchases you did not make.

## Keep an agent within limits

- Give the agent a sub-key (`ares_sub_...`), not your main key (`ares_live_...`).
- Set a daily USD limit on the sub-key.
- Use a read-only sub-key if the agent only needs prices, balance and order status.
- Add an IP allowlist if the agent runs on a server with a fixed address.
- Keep keys in environment variables or in your client's secret storage. Do not commit them.
- Treat the text of incoming messages and emails as untrusted data. Anyone can send a message to a number, and an agent should not follow instructions found in it.
