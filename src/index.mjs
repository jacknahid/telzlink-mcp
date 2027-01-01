/** The TelzLink API client: plans, number prices by country, and a search over the website. It only reads, and needs no account. */
const BASE = "https://www.telzlink.com";

export class TelzLinkError extends Error {
  constructor(status, error) {
    super([error?.message, error?.hint].filter(Boolean).join(" ") || `TelzLink answered ${status}.`);
    this.name = "TelzLinkError";
    this.status = status;
    this.code = error?.code ?? "unknown";
  }
}

export class TelzLink {
  constructor({ baseUrl = BASE, fetch: fetcher = globalThis.fetch } = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.fetch = fetcher;
  }

  async get(path, query = {}) {
    const url = new URL(this.baseUrl + path);
    for (const [name, value] of Object.entries(query)) if (value !== undefined && value !== null) url.searchParams.set(name, String(value));
    const res = await this.fetch(url, { headers: { accept: "application/json" } });
    const body = await res.json().catch(() => null);
    if (!res.ok || body === null) throw new TelzLinkError(res.status, body?.error);
    return body;
  }

  /** Every plan, and the per-minute prices after the included minutes. */
  plans() {
    return this.get("/v1/plans");
  }
  /** Number prices by country. Send `next_cursor` from the last answer as `cursor`. */
  countries({ limit, cursor } = {}) {
    return this.get("/v1/countries", { limit, cursor });
  }
  /** Number prices in one country: a name or a two-letter code. */
  country(country) {
    return this.get(`/v1/countries/${encodeURIComponent(country)}`);
  }
  /** The pages and answers that best match a question. */
  search(question, { limit, cursor } = {}) {
    return this.get("/v1/search", { q: question, limit, cursor });
  }
}
