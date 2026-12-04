import { EmptyState } from "gloomberb/components";
import { usePaneTickerIdentity } from "gloomberb/react";
import type { GloomPlugin, TickerResearchTabProps } from "gloomberb/types/plugin";
import { isKnownNonUsListing } from "gloomberb/utils";
import { awardDetailCache, awardsCache } from "./awards/client";
import { awardsHeadless } from "./awards/headless";
import { AwardsPane } from "./awards/pane";
import { AWARD_SERIES } from "./awards/series";
import { congressHeadless } from "./congress-trades/headless";
import { CONGRESS_TRADES_PANE_ID, CongressPane, CongressTradesPane } from "./congress-trades/pane";

function CongressTickerTab(props: TickerResearchTabProps) {
  const { ticker } = usePaneTickerIdentity();
  const symbol = ticker?.metadata.ticker;
  if (!symbol) return <EmptyState title="Select a ticker." />;
  return <CongressTradesPane key={symbol} {...props} paneId="congress" paneType="congress-trades" tickerFilter={symbol} />;
}

export const govPlugin: GloomPlugin = {
  id: "gov",
  name: "Government Awards & Congress",
  version: "1.0.0",
  description: "Government procurement awards and House/Senate periodic transaction disclosures.",
  homepage: "https://github.com/gloom-sh/gloom-gov",
  toggleable: true,
  targets: ["cli", "tui", "desktop", "web"],
  hosts: [],
  series: [...AWARD_SERIES],
  setup(ctx) {
    awardsCache.attach(ctx.persistence);
    awardDetailCache.attach(ctx.persistence);
    ctx.registerTickerResearchTab({
      id: "congress",
      name: "Congress",
      order: 38,
      component: CongressTickerTab,
      instruments: ["equity", "fund"],
      isVisible: ({ ticker }) => !isKnownNonUsListing(ticker),
    });
  },
  dispose() {
    awardsCache.reset();
    awardDetailCache.reset();
  },
  panes: [
    {
      id: "awards",
      name: "Government Awards",
      icon: "A",
      component: AwardsPane,
      defaultPosition: "right",
      defaultMode: "floating",
      defaultFloatingSize: { width: 132, height: 34 },
      shareItem: { ticker: true },
      tickerFollower: true,
      instruments: ["equity"],
      tableExport: true,
      headless: awardsHeadless,
      quickSettings: [{ type: "toggle", key: "awardAlerts", icon: "bell", label: "New awards above 1% of annual revenue" }],
      settings: {
        title: "Government awards",
        fields: [{
          type: "toggle",
          key: "awardAlerts",
          label: "New awards above 1% of annual revenue",
          description: "Notify while this pane is visible. Starts with the next refresh; historical backfills are excluded.",
        }],
      },
    },
    {
      id: CONGRESS_TRADES_PANE_ID,
      name: "Congress",
      icon: "G",
      component: CongressPane,
      defaultPosition: "right",
      defaultMode: "floating",
      defaultFloatingSize: { width: 112, height: 30 },
      tableExport: true,
    },
  ],
  paneTemplates: [
    {
      id: "awards-pane",
      paneId: "awards",
      label: "Government Awards",
      description: "Pro: government awards, company history, agency concentration and revenue exposure with source evidence.",
      keywords: ["awards", "contracts", "government", "procurement", "defense", "tenders", "obligations", "pro"],
      shortcut: { prefix: "AWARDS", argKind: "text", argOnlySelects: true, argPlaceholder: "ticker", argOptional: true },
      headless: awardsHeadless,
      createInstance: (_context, options) => {
        const symbol = (options?.symbol ?? options?.arg)?.trim().toUpperCase();
        return { placement: "floating", ...(symbol ? { title: `AWARDS ${symbol}`, binding: { kind: "fixed", symbol }, settings: { tab: "company" } } : {}) };
      },
    },
    {
      id: "congress-trades-pane",
      paneId: CONGRESS_TRADES_PANE_ID,
      label: "Congress Trades",
      description: "Track newly disclosed House and Senate periodic transaction reports.",
      keywords: ["congress", "house", "senate", "trades", "ptr", "stock", "disclosures"],
      shortcut: { prefix: "CG", argPlaceholder: "ticker", argKind: "ticker", argOptional: true },
      headless: congressHeadless,
      createInstance: (_context, options) => {
        const symbol = (options?.symbol ?? options?.arg)?.trim().toUpperCase();
        return symbol
          ? { instanceId: `${CONGRESS_TRADES_PANE_ID}:${symbol}`, title: `Congress ${symbol}`, placement: "floating", settings: { ticker: symbol } }
          : { placement: "floating" };
      },
    },
  ],
};

export default govPlugin;
