import { test } from "node:test";
import assert from "node:assert/strict";
import { formatBadgeCount, shouldShowBadgeCount } from "./helpers.ts";

test("shouldShowBadgeCount ve formatBadgeCount", () => {
  assert.equal(shouldShowBadgeCount(0), false);
  assert.equal(shouldShowBadgeCount(0, true), true);
  assert.equal(formatBadgeCount(120), "99+");
});
