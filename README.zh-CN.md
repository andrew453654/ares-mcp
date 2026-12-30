<p align="center">
  <a href="https://ares-sms.com/zh/mcp-ai-agents"><img src="assets/banner.png" alt="ARES MCP 服务器：智能体获取美国号码并读取 Telegram 验证码" width="100%"></a>
</p>

<h1 align="center">ARES MCP Server</h1>

<p align="center">为 AI 智能体提供手机号或临时邮箱，让它自己读取验证码。</p>

<p align="center">
  <a href="https://registry.modelcontextprotocol.io/?q=com.ares-sms%2Fares"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fregistry.modelcontextprotocol.io%2Fv0.1%2Fservers%2Fcom.ares-sms%252Fares%2Fversions%2Flatest&query=%24.server.version&label=MCP%20Registry&color=E03228" alt="MCP Registry version"></a>
  <a href="https://glama.ai/mcp/connectors/com.ares-sms/ares"><img src="https://img.shields.io/badge/Glama-listed-2b2b2b" alt="Listed on Glama"></a>
  <a href="https://mcpservers.org/servers/andrew453654/ares-mcp"><img src="https://mcpservers.org/badge.svg" alt="Listed on mcpservers.org"></a>
  <a href="https://github.com/andrew453654/ares-mcp/actions/workflows/ci.yml"><img src="https://github.com/andrew453654/ares-mcp/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2b2b2b" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://cursor.com/en/install-mcp?name=ares&config=eyJ1cmwiOiJodHRwczovL2FyZXMtc21zLmNvbS9hcGkvdjEvbWNwIiwiaGVhZGVycyI6eyJBdXRob3JpemF0aW9uIjoiQmVhcmVyIFlPVVJfQVJFU19LRVkifX0%3D"><img src="https://img.shields.io/badge/Install_in_Cursor-000000?style=for-the-badge&logo=cursor&logoColor=white" alt="安装到 Cursor"></a>
  <a href="https://insiders.vscode.dev/redirect/mcp/install?name=ares&inputs=%5B%7B%22type%22%3A%22promptString%22%2C%22id%22%3A%22ares_api_key%22%2C%22description%22%3A%22ARES%20API%20key%22%2C%22password%22%3Atrue%7D%5D&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fares-sms.com%2Fapi%2Fv1%2Fmcp%22%2C%22headers%22%3A%7B%22Authorization%22%3A%22Bearer%20%24%7Binput%3Aares_api_key%7D%22%7D%7D"><img src="https://img.shields.io/badge/Install_in_VS_Code-0078D4?style=for-the-badge" alt="安装到 VS Code"></a>
</p>

<p align="center">
  <a href="https://ares-sms.com">官网</a> ·
  <a href="https://ares-sms.com/api/v1/docs?lang=zh">API 文档</a> ·
  <a href="docs/tools.md">工具参考</a> ·
  <a href="docs/clients.md">所有客户端</a> ·
  <a href="https://t.me/arescontrol">支持</a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.ru.md">Русский</a> · <b>简体中文</b></p>

ARES 是一个托管的 [MCP](https://modelcontextprotocol.io) 服务器，无需安装：把地址和 API 密钥添加到你的客户端即可。

- **短信号码。** 比较 180 多个国家和地区的实时价格与库存，购买一次性号码，或按天租用。
- **临时邮箱。** 获取一次性邮箱地址，或租用邮箱 1 至 24 小时，由智能体读取验证码和链接。
- **未收到验证码可退款。** 一次性订单如未收到验证码，取消或超时后，款项会退回 ARES 余额。
- **支出可控。** 为智能体单独创建密钥，并设置每日美元限额。
- **信誉检测。** 查看手机号或邮箱的欺诈风险和线路类型。

## 演示

<p align="center"><img src="assets/demo-zh.gif" alt="智能体比较价格，购买用于 Amazon 的美国号码，并读取短信验证码" width="100%"></p>

<p align="center"><sub>2026 年 12 月 30 日真实购买过程的回放。等待时间已剪掉，号码部分隐藏。</sub></p>

## 快速开始

### 1. 获取密钥

登录 [ares-sms.com](https://ares-sms.com)，打开“工具箱”菜单并创建 API 密钥。如果智能体需要购买号码或邮箱，请先充值。

### 2. 连接客户端

| 设置 | 值 |
| --- | --- |
| 地址 | `https://ares-sms.com/api/v1/mcp` |
| 传输方式 | Streamable HTTP |
| 请求头 | `Authorization: Bearer YOUR_ARES_KEY` |

请将 `YOUR_ARES_KEY` 替换为你的密钥。

<details open>
<summary><b>Cherry Studio</b></summary>

打开“设置”中的 MCP 服务器，选择添加并从 JSON 导入：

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

</details>

<details>
<summary><b>Kimi Code CLI</b></summary>

```bash
kimi mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

</details>

<details>
<summary><b>Qwen Code</b></summary>

```bash
qwen mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

</details>

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

</details>

<details>
<summary><b>Cursor 和 Trae</b></summary>

Cursor 的配置文件是 `~/.cursor/mcp.json`，Trae 的项目配置文件是 `.trae/mcp.json`：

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
<summary><b>Claude Desktop</b></summary>

需要 Node.js 18 或更高版本以及 Git。添加到 `claude_desktop_config.json`：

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

VS Code、Codex、Windsurf、Cline、Roo Code、Gemini CLI、Zed 和 LibreChat 的配置见[所有客户端](docs/clients.md)（英文）。

### 3. 向智能体提问

> 帮我获取一个用于 Telegram 的美国号码，价格不超过 1 美元。等待验证码并告诉我。如果没有收到，就取消订单。

> 现在哪些国家的 Discord 号码最便宜且有库存？列出五个，不要购买。

> 获取一个用于 github.com 的临时邮箱，收到确认链接后发给我。

## 工具

查看工具列表不需要密钥，调用工具需要密钥。参数说明见[工具参考](docs/tools.md)（英文）。

| 工具 | 作用 | 可能产生费用 |
| --- | --- | :---: |
| **短信号码** | | |
| `ares_list_sms_services` | 查找支持的服务 | |
| `ares_list_sms_countries` | 列出某项服务可用的国家和地区 | |
| `ares_get_sms_offers` | 查询实时价格和库存 | |
| `ares_get_sms_prefixes` | 列出区号和号码前缀 | |
| `ares_buy_sms_number` | 购买或租用号码 | 是 |
| `ares_get_sms_order` | 读取验证码和短信内容 | |
| `ares_list_sms_orders` | 列出最近的订单 | |
| `ares_manage_sms_order` | 取消订单、再次请求短信或完成订单 | |
| **邮箱** | | |
| `ares_get_email_domains` | 查询邮箱域名和价格 | |
| `ares_buy_email` | 购买一次性邮箱地址 | 是 |
| `ares_rent_multisite_email` | 租用邮箱 1 至 24 小时 | 是 |
| `ares_get_email_order` | 读取邮件中的验证码或链接 | |
| `ares_manage_email_order` | 取消、重复使用或延长邮箱订单 | 是 |
| **账户与检测** | | |
| `ares_get_account` | 查看余额和订阅状态 | |
| `ares_create_topup_invoice` | 生成充值付款链接，由你本人付款 | |
| `ares_check_topup` | 查询充值账单是否已付款 | |
| `ares_check_reputation` | 检测手机号或邮箱的欺诈风险和线路类型 | 是 |

## 为智能体设置受限密钥

开通 Ares Pro 后，最多可以创建 5 个子密钥。请为每个自主运行的智能体使用单独的子密钥，主密钥由自己保管。

| 限制 | 作用 |
| --- | --- |
| 权限 | 只读，或读取和购买。只读密钥不能购买、取消订单或进行信誉检测。 |
| 每日限额 | 密钥每天最多可以花费的美元金额 |
| IP 白名单 | 允许使用该密钥的 IP 地址 |

智能体还可以在调用 `ares_buy_sms_number` 时传入 `max_price`，限制单个号码的最高价格。更多建议见 [SECURITY.md](SECURITY.md)（英文）。

## 价格

所有费用以美元计价，从 ARES 余额中扣除。购买前可以用 `ares_get_sms_offers` 和 `ares_get_email_domains` 查询当前价格。

普通密钥无需订阅即可使用。Ares Pro 每 30 天 10 美元，提供更低的价格、子密钥、更高的请求频率上限和每日免费信誉检测。

一次性订单如未收到验证码，将全额退回 ARES 余额。租用订单不退款，因为号码或邮箱在租期内为你保留。详见[服务条款](https://ares-sms.com/api/terms?lang=en)（英文）。

## 支持

请通过 Telegram 联系 [@arescontrol](https://t.me/arescontrol)，或[提交 issue](https://github.com/andrew453654/ares-mcp/issues/new/choose)。请勿公开密钥、号码或验证码。

请仅将号码和邮箱用于你有权创建的账户，并遵守相应服务的规则。禁止用于欺诈、钓鱼和垃圾信息。ARES 与文中提到的服务没有关联。

## 许可证

本仓库中的文件采用 [MIT](LICENSE) 许可证。
