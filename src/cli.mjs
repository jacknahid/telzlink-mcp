#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { TelzLink } from "./index.mjs";
import { serve } from "./mcp.mjs";

const HELP = `telzlink: TelzLink plans and phone number prices, from the terminal.

  telzlink plans               the plans
  telzlink country <name>      what a number costs in one country
  telzlink countries           every country, one a line
  telzlink search <question>   answers from the TelzLink website
  telzlink mcp                 run as an MCP server over stdio

  --json                       print the API's answer as it is
`;

const usd = (n) => `$${n}`;
const number = (n) => {
  const type = `${n.type}:`.padEnd(12);
  if (n.price_on_request) return `${type}price on request`;
  const cost = n.included_in_plan ? "in every plan" : `plan + ${usd(n.monthly_add_on)} a month`;
  return type + cost + (n.setup_fee ? `, ${usd(n.setup_fee)} once` : "");
};

export async function run(args, { client = new TelzLink(), print = console.log } = {}) {
  const asJson = args.includes("--json");
  const [command, ...rest] = args.filter((a) => a !== "--json");
  const said = rest.join(" ");
  const show = (data, text) => print(asJson ? JSON.stringify(data, null, 2) : text(data));
  switch (command) {
    case "plans":
      show(await client.plans(), (d) => [...d.plans.map((p) => `${p.name.padEnd(10)}${usd(p.monthly_price)} a month per number, ${p.included_minutes} minutes included`), `Sign up: ${d.sign_up_url}`].join("\n"));
      return 0;
    case "country":
      if (!said) break;
      show(await client.country(said), (d) => [d.name, ...d.numbers.map(number), d.page_url].join("\n"));
      return 0;
    case "countries":
      show(await client.countries(), (d) => d.countries.map((c) => `${c.code}  ${c.name}`).join("\n"));
      return 0;
    case "search":
      if (!said) break;
      show(await client.search(said), (d) => d.results.map((r) => `${r.name}\n${r.text}\n${r.url}`).join("\n\n") || "Nothing on the site matches that question.");
      return 0;
    case "mcp":
      await serve();
      return 0;
    case undefined:
    case "help":
    case "--help":
    case "-h":
      print(HELP);
      return 0;
  }
  print(HELP);
  return 1;
}

// npm starts this file through a link, so the two paths are compared as real files.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // With no command it is the MCP server, when started as `telzlink-mcp` or by a program instead of a person at a terminal.
  // npx starts the package as `telzlink`, so the name alone is not enough.
  const args = process.argv.slice(2);
  const asServer = !args.length && (/telzlink-mcp$/.test(process.argv[1]) || !process.stdin.isTTY);
  run(asServer ? ["mcp"] : args).then(
    (code) => (process.exitCode = code),
    (error) => {
      console.error(error.message);
      process.exitCode = 1;
    },
  );
}
