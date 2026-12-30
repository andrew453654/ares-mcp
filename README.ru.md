<p align="center">
  <a href="https://ares-sms.com/en/mcp-ai-agents"><img src="assets/banner.png" alt="MCP-сервер ARES: агент берёт номер США и читает код Telegram" width="100%"></a>
</p>

<h1 align="center">ARES MCP Server</h1>

<p align="center">Дайте ИИ-агенту номер телефона или временную почту, и он сам прочитает код подтверждения.</p>

<p align="center">
  <a href="https://registry.modelcontextprotocol.io/?q=com.ares-sms%2Fares"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fregistry.modelcontextprotocol.io%2Fv0.1%2Fservers%2Fcom.ares-sms%252Fares%2Fversions%2Flatest&query=%24.server.version&label=MCP%20Registry&color=E03228" alt="MCP Registry version"></a>
  <a href="https://glama.ai/mcp/connectors/com.ares-sms/ares"><img src="https://img.shields.io/badge/Glama-listed-2b2b2b" alt="Listed on Glama"></a>
  <a href="https://mcpservers.org/servers/andrew453654/ares-mcp"><img src="https://mcpservers.org/badge.svg" alt="Listed on mcpservers.org"></a>
  <a href="https://github.com/andrew453654/ares-mcp/actions/workflows/ci.yml"><img src="https://github.com/andrew453654/ares-mcp/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2b2b2b" alt="MIT license"></a>
</p>

<p align="center">
  <a href="https://cursor.com/en/install-mcp?name=ares&config=eyJ1cmwiOiJodHRwczovL2FyZXMtc21zLmNvbS9hcGkvdjEvbWNwIiwiaGVhZGVycyI6eyJBdXRob3JpemF0aW9uIjoiQmVhcmVyIFlPVVJfQVJFU19LRVkifX0%3D"><img src="https://img.shields.io/badge/Install_in_Cursor-000000?style=for-the-badge&logo=cursor&logoColor=white" alt="Установить в Cursor"></a>
  <a href="https://insiders.vscode.dev/redirect/mcp/install?name=ares&inputs=%5B%7B%22type%22%3A%22promptString%22%2C%22id%22%3A%22ares_api_key%22%2C%22description%22%3A%22ARES%20API%20key%22%2C%22password%22%3Atrue%7D%5D&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fares-sms.com%2Fapi%2Fv1%2Fmcp%22%2C%22headers%22%3A%7B%22Authorization%22%3A%22Bearer%20%24%7Binput%3Aares_api_key%7D%22%7D%7D"><img src="https://img.shields.io/badge/Install_in_VS_Code-0078D4?style=for-the-badge" alt="Установить в VS Code"></a>
</p>

<p align="center">
  <a href="https://ares-sms.com">Сайт</a> ·
  <a href="https://ares-sms.com/api/v1/docs">Документация API</a> ·
  <a href="docs/tools.md">Справочник инструментов</a> ·
  <a href="docs/clients.md">Все клиенты</a> ·
  <a href="https://t.me/arescontrol">Поддержка</a>
</p>

<p align="center"><a href="README.md">English</a> · <b>Русский</b> · <a href="README.zh-CN.md">简体中文</a></p>

ARES — это готовый [MCP-сервер](https://modelcontextprotocol.io), который работает на нашей стороне. Устанавливать ничего не нужно: добавьте в свой клиент адрес и API-ключ.

- **Номера для SMS.** Актуальные цены и наличие в 180+ странах, разовая покупка или аренда на несколько дней.
- **Временная почта.** Разовый адрес или аренда ящика на срок от 1 до 24 часов, агент сам читает коды и ссылки.
- **Возврат, если код не пришёл.** Деньги за неиспользованный разовый заказ возвращаются на баланс ARES после отмены или по истечении времени.
- **Контроль расходов.** Дайте агенту отдельный ключ с дневным лимитом в долларах.
- **Проверка репутации.** Риск мошенничества и тип линии для номера или почты.

## Демо

<p align="center"><img src="assets/demo-ru.gif" alt="Агент сравнивает цены, покупает номер США для Amazon и читает код из SMS" width="100%"></p>

<p align="center"><sub>Повтор настоящей покупки 30 декабря 2026 года. Ожидание вырезано, номер частично скрыт.</sub></p>

## Быстрый старт

### 1. Получите ключ

Войдите на [ares-sms.com](https://ares-sms.com), откройте меню «Инструменты» и создайте API-ключ. Если агент будет что-то покупать, пополните баланс.

### 2. Подключите клиент

| Параметр | Значение |
| --- | --- |
| Адрес | `https://ares-sms.com/api/v1/mcp` |
| Транспорт | Streamable HTTP |
| Заголовок | `Authorization: Bearer YOUR_ARES_KEY` |

**Claude Code**

```bash
claude mcp add --transport http ares https://ares-sms.com/api/v1/mcp \
  --header "Authorization: Bearer YOUR_ARES_KEY"
```

**Cursor**, файл `~/.cursor/mcp.json`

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

**Claude Desktop**, файл `claude_desktop_config.json`. Нужны Node.js 18 или новее и Git.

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

VS Code, Codex, Windsurf, Cline, Roo Code, Gemini CLI, Zed и LibreChat: [настройка всех клиентов](docs/clients.md) (на английском).

### 3. Попросите агента

> Возьми номер США для Telegram не дороже 1 $. Дождись кода и напиши его мне. Если ничего не придёт, отмени заказ.

> В каких странах сейчас самые дешёвые номера для Discord? Покажи пять, ничего не покупай.

> Возьми временную почту для github.com и пришли мне ссылку подтверждения, когда она придёт.

## Инструменты

Список инструментов виден без ключа, для вызова ключ нужен. Параметры описаны в [справочнике](docs/tools.md) (на английском).

| Инструмент | Что делает | Может тратить деньги |
| --- | --- | :---: |
| **Номера для SMS** | | |
| `ares_list_sms_services` | Ищет сервис | |
| `ares_list_sms_countries` | Показывает страны для сервиса | |
| `ares_get_sms_offers` | Показывает цены и наличие | |
| `ares_get_sms_prefixes` | Показывает коды городов и префиксы | |
| `ares_buy_sms_number` | Покупает или арендует номер | Да |
| `ares_get_sms_order` | Читает код и сообщения | |
| `ares_list_sms_orders` | Показывает последние заказы | |
| `ares_manage_sms_order` | Отменяет заказ, запрашивает ещё одну SMS или завершает его | |
| **Почта** | | |
| `ares_get_email_domains` | Показывает домены и цены | |
| `ares_buy_email` | Покупает разовый адрес | Да |
| `ares_rent_multisite_email` | Арендует ящик на 1–24 часа | Да |
| `ares_get_email_order` | Читает код или ссылку из письма | |
| `ares_manage_email_order` | Отменяет, повторяет или продлевает заказ | Да |
| **Аккаунт и проверки** | | |
| `ares_get_account` | Показывает баланс и подписку | |
| `ares_create_topup_invoice` | Создаёт ссылку на пополнение баланса, оплачиваете её вы сами | |
| `ares_check_topup` | Проверяет, оплачен ли счёт | |
| `ares_check_reputation` | Проверяет риск и тип линии номера или почты | Да |

## Ограниченный ключ для агента

С Ares Pro можно создать до 5 суб-ключей. Выдавайте отдельный суб-ключ каждому агенту, который работает без присмотра, а основной ключ держите у себя.

| Ограничение | Что даёт |
| --- | --- |
| Доступ | Только чтение или чтение и покупка. Ключ только для чтения не может покупать, отменять заказы и проверять репутацию. |
| Дневной лимит | Сколько долларов ключ может потратить за день |
| Список IP | С каких адресов ключ работает |

Агент также может передать `max_price` в `ares_buy_sms_number`: это потолок цены за один номер. Другие советы есть в [SECURITY.md](SECURITY.md) (на английском).

## Цены

Покупки оплачиваются с баланса ARES в долларах. `ares_get_sms_offers` и `ares_get_email_domains` показывают актуальные цены до покупки.

Обычный ключ работает без подписки. Ares Pro стоит 10 $ за 30 дней и даёт цены ниже, суб-ключи, больше запросов в минуту и бесплатные ежедневные проверки репутации.

За разовый заказ без кода деньги полностью возвращаются на баланс ARES. Аренда не возвращается, потому что номер или ящик закреплён за вами. Подробнее в [условиях использования](https://ares-sms.com/api/terms?lang=ru).

## Поддержка

Напишите в Telegram [@arescontrol](https://t.me/arescontrol) или [создайте issue](https://github.com/andrew453654/ares-mcp/issues/new/choose). Не публикуйте ключи, номера и коды.

Используйте номера и почту только для аккаунтов, которые вам разрешено создавать, и соблюдайте правила сервисов. Мошенничество, фишинг и спам запрещены. ARES не связан с упомянутыми сервисами.

## Лицензия

[MIT](LICENSE), для файлов этого репозитория.
