# AGENTS.md

`telzlink-mcp` is TelzLink's API client, command line tool and MCP server, in plain JavaScript with no dependencies and no build step.

- `src/index.mjs`: the API client. `src/index.d.ts` holds its types; change both together.
- `src/cli.mjs`: the `telzlink` command.
- `src/mcp.mjs`: the MCP server over stdio. It passes messages to https://www.telzlink.com/mcp and has no tools of its own.
- `skills/`: skills for AI agents, the same text as https://www.telzlink.com/.well-known/agent-skills/index.json.
- `plugin.json`, `mcp.json`: the Agent Plugins manifest. `server.json`: the entry for the MCP registry.

Run the tests with `npm test`. They use no network.

Rules: add no dependency. Never print prices from this repository; read them from the API. Keep the version the same in `package.json`, `plugin.json` and `server.json`.
