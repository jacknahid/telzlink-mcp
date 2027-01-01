export interface Plan {
  id: string;
  name: string;
  monthly_price: number;
  yearly_price: number;
  included_minutes: number;
  included_texts: number;
  team_logins: number;
  live_calendar_booking: boolean;
  whatsapp: boolean;
  slack: boolean;
  crm: boolean;
  zapier: boolean;
  assistant_connector: boolean;
}
export interface Plans {
  currency: string;
  price_as_of: string;
  billed: string;
  plans: Plan[];
  yearly_discount_percent: number;
  after_included_minutes: {
    ai_agent_per_minute: number;
    forwarding_us_canada_per_minute: number;
    forwarding_uk_australia_mobile_per_minute: number;
    paid_from: string;
    top_ups: number[];
  };
  sign_up_url: string;
  page_url: string;
}
export interface NumberPrice {
  type: string;
  included_in_plan: boolean;
  monthly_add_on: number | null;
  setup_fee: number | null;
  price_on_request: boolean;
}
export interface Country {
  code: string;
  name: string;
  numbers: NumberPrice[];
  page_url: string;
}
export interface Countries {
  currency: string;
  price_as_of: string;
  note: string;
  total: number;
  countries: Country[];
  next_cursor: string | null;
}
export interface SearchResult {
  id: string;
  type: "Question" | "WebPage" | "Service";
  name: string;
  text: string;
  url: string;
}
export interface Paging {
  limit?: number;
  cursor?: string;
}
export class TelzLinkError extends Error {
  status: number;
  code: string;
}
export class TelzLink {
  constructor(options?: { baseUrl?: string; fetch?: typeof fetch });
  plans(): Promise<Plans>;
  countries(paging?: Paging): Promise<Countries>;
  country(country: string): Promise<Country & { currency: string; price_as_of: string }>;
  search(question: string, paging?: Paging): Promise<{ query: string; results: SearchResult[]; next_cursor: string | null }>;
}
