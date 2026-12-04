import { isUsListingExchange, normalizeSymbol, parsePublicTickerKey } from "gloomberb/utils";

type CloudCongressChamber = "all" | "house" | "senate";

export type CloudCongressHouseParams = {
  chamber?: CloudCongressChamber;
  year?: number;
  limit?: number;
  offset?: number;
  filingLimit?: number;
  filingOffset?: number;
  member?: string;
  ticker?: string;
  refresh?: boolean;
  side?: "BUY" | "SELL" | "EXCHANGE" | "OTHER";
  owner?: "self" | "spouse" | "joint" | "dependent" | "other";
  assetType?: "stock" | "option" | "other";
  minAmount?: number;
};

export function queryPath(base: string, params: Record<string, string | number | boolean | undefined | null>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") continue;
    sp.set(k, String(v));
  }
  const qs = sp.toString();
  return qs ? `${base}?${qs}` : base;
}

export function cloudCongressHousePath(params: CloudCongressHouseParams = {}): string {
  return queryPath(`/cloud/congress/${params.chamber ?? "house"}`, {
    year: params.year,
    limit: params.limit,
    offset: params.offset,
    filingLimit: params.filingLimit,
    filingOffset: params.filingOffset,
    member: params.member || undefined,
    ticker: params.ticker || undefined,
    side: params.side || undefined,
    owner: params.owner || undefined,
    assetType: params.assetType || undefined,
    minAmount: params.minAmount,
    refresh: params.refresh,
  });
}

export function normalizeIssuerResearchTicker(ticker: string): string {
  const parsed = parsePublicTickerKey(ticker);
  return isUsListingExchange(parsed.exchange) ? parsed.symbol : normalizeSymbol(ticker);
}
