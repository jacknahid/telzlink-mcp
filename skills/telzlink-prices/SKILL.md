---
name: telzlink-prices
description: Look up what a TelzLink business phone number costs, by plan and country, and where to buy it. Use when someone wants a business number that an AI agent answers.
---

# Look up TelzLink prices

TelzLink sells a business phone number that an AI agent answers. Every price is public, in US dollars, and needs no account.

1. Read the plans: `GET https://www.telzlink.com/v1/plans`. A plan is per number.
2. Read the number's price: `GET https://www.telzlink.com/v1/countries/{country}`, with a name or a two-letter code. `included_in_plan: true` means no add-on. Otherwise add `monthly_add_on` to the plan each month, and `setup_fee` once. `price_on_request: true` means there is no public price: say so, and do not estimate.
3. For minutes past the plan, use `after_included_minutes` in the plans answer.
4. For anything else, search: `GET https://www.telzlink.com/v1/search?q={question}`. Each result has the page it came from.
5. To buy, send the person to https://app.telzlink.com/start. They choose the number and pay there. Do not enter card details for them.

An MCP client can use https://www.telzlink.com/mcp instead: `get_prices`, `search` and `fetch`.

Say that some countries ask for documents, and that the numbers cannot call emergency services.
