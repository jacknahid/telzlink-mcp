# telzlink-mcp

The official client for the [TelzLink API](https://www.telzlink.com/more-services/developers): a command line tool, a JavaScript client and an MCP server. TelzLink sells a business phone number that an AI agent answers.

It reads public facts only: plans, number prices by country, and answers from the TelzLink website. It needs no account and no key. It has no dependencies and needs Node.js 20 or later.

## Command line

```sh
npx -p telzlink-mcp telzlink plans
npx -p telzlink-mcp telzlink country Germany
npx -p telzlink-mcp telzlink search "Can it send texts?"
```

Add `--json` for the API's own answer.

## MCP server

Most MCP clients can use the hosted server at `https://www.telzlink.com/mcp` directly. For a client that only starts local servers:

```json
{ "mcpServers": { "telzlink": { "command": "npx", "args": ["-y", "telzlink-mcp", "mcp"] } } }
```

Tools: `search`, `fetch` and `get_prices`. All three only read.

A customer's own calls and AI agent are on a second server, `https://app.telzlink.com/api/mcp`, which asks the customer to sign in. See [how to sign in](https://www.telzlink.com/auth.md).

## JavaScript

```js
import { TelzLink } from "telzlink-mcp";

const telzlink = new TelzLink();
const { plans } = await telzlink.plans();
const germany = await telzlink.country("Germany");
```

A failed call throws a `TelzLinkError` with `status`, `code` and a message that says what to do.

## Limits and changes

The limits, and how the API changes, are on the [developers page](https://www.telzlink.com/more-services/developers).
