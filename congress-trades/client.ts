import { cloudRequest } from "gloomberb/cloud";
import type { CloudCongressHousePayload } from "../congress-types";
import { cloudCongressHousePath, normalizeIssuerResearchTicker, type CloudCongressHouseParams } from "../congress-paths";

export interface CongressClient {
  getCloudCongressHouse?: (params?: CloudCongressHouseParams, options?: { signal?: AbortSignal }) => Promise<CloudCongressHousePayload>;
}

export function loadCongressHouse(
  params: CloudCongressHouseParams = {},
  client?: CongressClient,
  signal?: AbortSignal,
): Promise<CloudCongressHousePayload> {
  const ticker = params.ticker ? normalizeIssuerResearchTicker(params.ticker) : undefined;
  const normalized = ticker ? { ...params, ticker } : params;
  if (client?.getCloudCongressHouse) {
    return client.getCloudCongressHouse(normalized, { signal });
  }
  return cloudRequest<CloudCongressHousePayload>(cloudCongressHousePath(normalized), signal ? { signal } : undefined);
}
