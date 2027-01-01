/** An MCP server over stdio that passes each message to TelzLink's hosted server, for clients that cannot open a web address. */
import { createInterface } from "node:readline";

const ENDPOINT = "https://www.telzlink.com/mcp";

export async function forward(line, { endpoint = ENDPOINT, fetch: fetcher = globalThis.fetch } = {}) {
  let id = null;
  try {
    id = JSON.parse(line).id ?? null;
  } catch {
    return JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Send one JSON-RPC 2.0 message on each line." } });
  }
  try {
    const res = await fetcher(endpoint, { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream" }, body: line });
    if (res.status === 202) return null;
    const body = await res.json();
    if (body?.jsonrpc) return JSON.stringify(body);
    throw new Error(body?.error?.message ?? `TelzLink answered ${res.status}.`);
  } catch (error) {
    return id === null ? null : JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32603, message: `TelzLink could not be reached: ${error.message}` } });
  }
}

export async function serve(input = process.stdin, output = process.stdout, options) {
  const waiting = [];
  for await (const line of createInterface({ input })) {
    if (line.trim()) waiting.push(forward(line, options).then((answer) => answer && output.write(`${answer}\n`)));
  }
  await Promise.all(waiting);
}
