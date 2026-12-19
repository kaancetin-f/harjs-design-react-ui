import { test } from "node:test";
import assert from "node:assert/strict";
import { indicatorPosition, nextEnabledIndex } from "./helpers.ts";

test("nextEnabledIndex disabled seçenekleri atlar ve başa sarar", () => {
  const disabled = [false, true, false, false];
  assert.equal(nextEnabledIndex(0, disabled, "ArrowRight"), 2);
  assert.equal(nextEnabledIndex(3, disabled, "ArrowRight"), 0);
  assert.equal(nextEnabledIndex(2, disabled, "ArrowLeft"), 0);
  assert.equal(nextEnabledIndex(0, disabled, "ArrowLeft"), 3);
  assert.equal(nextEnabledIndex(2, disabled, "Home"), 0);
  assert.equal(nextEnabledIndex(0, [false, false, true], "End"), 1);
  assert.equal(nextEnabledIndex(1, disabled, "Enter"), 1);
});

test("indicatorPosition seçeneğin sırasına göre konum verir", () => {
  const first = indicatorPosition(0, 3);
  assert.match(first.width, /\/ 3\)$/);
  assert.match(first.left, /\* 0\)$/);
  assert.match(indicatorPosition(2, 3).left, /\* 2\)$/);
});
