import { expect, test } from "bun:test";
import govPlugin from "./index";
import { cloudCongressHousePath } from "./congress-paths";

test("exports AWARDS and CG panes", () => {
  expect(govPlugin.id).toBe("gov");
  expect(govPlugin.panes?.map((p) => p.id)).toEqual(["awards", "congress-trades"]);
  expect(cloudCongressHousePath({ chamber: "senate", ticker: "NVDA" })).toBe("/cloud/congress/senate?ticker=NVDA");
});
