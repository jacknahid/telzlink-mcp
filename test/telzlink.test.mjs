import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { test } from "node:test";
import { run } from "../src/cli.mjs";
import { TelzLink, TelzLinkError } from "../src/index.mjs";
import { forward } from "../src/mcp.mjs";

const answering = (body, status = 200) => {
  const calls = [];
  return { calls, fetch: async (url, init) => (calls.push({ url: String(url), init }), new Response(body === null ? null : JSON.stringify(body), { status })) };
};

test("the client builds the address and returns the answer", async () => {
  const api = answering({ results: [] });
  await new TelzLink({ fetch: api.fetch }).search("a UK number?", { limit: 2 });
  assert.equal(api.calls[0].url, "https://www.telzlink.com/v1/search?q=a+UK+number%3F&limit=2");
});

test("a failed call says what to do", async () => {
  const api = answering({ error: { code: "not_found", message: "No price for that country.", hint: "Send a name." } }, 404);
  await assert.rejects(new TelzLink({ fetch: api.fetch }).country("Atlantis"), (e) => e instanceof TelzLinkError && e.status === 404 && e.code === "not_found" && /Send a name/.test(e.message));
});

test("the command line prints a country, and its help for a command it does not know", async () => {
  const out = [];
  const numbers = [{ type: "local", included_in_plan: false, monthly_add_on: 3, setup_fee: 2, price_on_request: false }, { type: "mobile", included_in_plan: false, monthly_add_on: null, setup_fee: null, price_on_request: true }];
  const client = new TelzLink({ fetch: answering({ name: "Germany", numbers, page_url: "https://x.test" }).fetch });
  assert.equal(await run(["country", "Germany"], { client, print: (s) => out.push(s) }), 0);
  assert.equal(out[0], "Germany\nlocal:      plan + $3 a month, $2 once\nmobile:     price on request\nhttps://x.test");
  assert.equal(await run(["nope"], { client, print: (s) => out.push(s) }), 1);
  assert.match(out[1], /telzlink plans/);
});

test("the MCP server passes a message on, keeps quiet for a notification and reports a failure", async () => {
  const api = answering({ jsonrpc: "2.0", id: 7, result: {} });
  assert.deepEqual(JSON.parse(await forward('{"jsonrpc":"2.0","id":7,"method":"ping"}', { fetch: api.fetch })), { jsonrpc: "2.0", id: 7, result: {} });
  assert.equal(await forward('{"jsonrpc":"2.0","method":"notifications/initialized"}', { fetch: answering(null, 202).fetch }), null);
  const limited = JSON.parse(await forward('{"jsonrpc":"2.0","id":8,"method":"ping"}', { fetch: answering({ error: { message: "Too many." } }, 429).fetch }));
  assert.equal(limited.id, 8);
  assert.match(limited.error.message, /Too many/);
  assert.equal(JSON.parse(await forward("not json")).error.code, -32700);
});

test("started by a program with no command, under either name, it is the MCP server", () => {
  const dir = mkdtempSync(join(tmpdir(), "telzlink-"));
  try {
    for (const name of ["telzlink", "telzlink-mcp"]) {
      const link = join(dir, name);
      symlinkSync(fileURLToPath(new URL("../src/cli.mjs", import.meta.url)), link);
      const { stdout } = spawnSync(process.execPath, [link], { input: "not json\n", encoding: "utf8" });
      assert.equal(JSON.parse(stdout).error.code, -32700, name);
    }
  } finally {
    rmSync(dir, { recursive: true });
  }
});
