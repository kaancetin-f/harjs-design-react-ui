import { test } from "node:test";
import assert from "node:assert/strict";
import { badgeColorToken, formatBadgeCount, shouldShowBadgeCount } from "./helpers.ts";

test("badgeColorToken palet rengini uyarlanır rampaya bağlar", () => {
  assert.equal(badgeColorToken("blue", 500), "var(--color-blue-500)");
  assert.equal(badgeColorToken("gray", 700), "var(--color-gray-700)");
});

test("badgeColorToken white için semantic token döner", () => {
  assert.equal(badgeColorToken("white", 500), "var(--color-background-floating)");
  assert.equal(badgeColorToken("white", 700), "var(--color-text-primary)");
});

test("shouldShowBadgeCount ve formatBadgeCount", () => {
  assert.equal(shouldShowBadgeCount(0), false);
  assert.equal(shouldShowBadgeCount(0, true), true);
  assert.equal(formatBadgeCount(120), "99+");
});
