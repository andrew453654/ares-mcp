"""List the ARES tools and, with a key, show live offers for one service.

    pip install "mcp>=1.10,<2"
    python examples/list_tools.py
    ARES_API_KEY=ares_sub_... python examples/list_tools.py
"""

import asyncio
import os

from mcp import ClientSession
from mcp.client.streamable_http import streamablehttp_client

URL = "https://ares-sms.com/api/v1/mcp"


async def main() -> None:
    key = os.environ.get("ARES_API_KEY")
    headers = {"Authorization": f"Bearer {key}"} if key else {}

    async with streamablehttp_client(URL, headers=headers, terminate_on_close=False) as (read, write, _):
        async with ClientSession(read, write) as session:
            await session.initialize()

            for tool in (await session.list_tools()).tools:
                print(tool.name)

            if key:
                offers = await session.call_tool(
                    "ares_get_sms_offers", {"service": "telegram", "country": "US"}
                )
                print(offers.content[0].text)


asyncio.run(main())
