import { test } from "node:test";
import assert from "node:assert/strict";
import { menuPosition, nextMenuIndex } from "./helpers.ts";

test("nextMenuIndex ok tuşlarıyla döngüsel ilerler", () => {
  assert.equal(nextMenuIndex(0, 3, "ArrowDown"), 1);
  assert.equal(nextMenuIndex(2, 3, "ArrowDown"), 0);
  assert.equal(nextMenuIndex(0, 3, "ArrowUp"), 2);
  assert.equal(nextMenuIndex(-1, 3, "ArrowDown"), 0);
  assert.equal(nextMenuIndex(-1, 3, "ArrowUp"), 2);
});

test("nextMenuIndex Home/End ve bilinmeyen tuş", () => {
  assert.equal(nextMenuIndex(1, 4, "Home"), 0);
  assert.equal(nextMenuIndex(1, 4, "End"), 3);
  assert.equal(nextMenuIndex(1, 4, "Tab"), null);
  assert.equal(nextMenuIndex(0, 0, "ArrowDown"), null);
});

test("menuPosition ekranın yarısına göre yön seçer", () => {
  const viewport = { width: 1000, height: 800 };
  const menu = { width: 280, height: 120 };
  assert.deepEqual(menuPosition({ top: 100, bottom: 136, left: 50, right: 86 }, menu, viewport, 6), { top: 142, left: 50 });
  assert.deepEqual(menuPosition({ top: 600, bottom: 636, left: 800, right: 836 }, menu, viewport, 6), {
    top: 474,
    left: 556,
  });
});
