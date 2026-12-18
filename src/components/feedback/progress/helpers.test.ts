import assert from "node:assert/strict";
import { test } from "node:test";
import { getProgressColor, normalizeProgressValue } from "./helpers.ts";

test("normalizeProgressValue clamps into 0-100", () => {
  assert.equal(normalizeProgressValue(-5), 0);
  assert.equal(normalizeProgressValue(42), 42);
  assert.equal(normalizeProgressValue(140), 100);
  assert.equal(normalizeProgressValue(Number.NaN), 0);
});

test("getProgressColor defaults to Brand (primary)", () => {
  assert.equal(getProgressColor(10), "primary");
  assert.equal(getProgressColor(90, undefined, true), "primary");
});

test("getProgressColor keeps an explicit color", () => {
  assert.equal(getProgressColor(10, "green", false, true), "green");
});

test("getProgressColor infers bands only with autoColor", () => {
  assert.equal(getProgressColor(20, undefined, false, true), "red");
  assert.equal(getProgressColor(40, undefined, false, true), "orange");
  assert.equal(getProgressColor(60, undefined, false, true), "blue");
  assert.equal(getProgressColor(90, undefined, false, true), "green");
  assert.equal(getProgressColor(20, undefined, true, true), "green");
});
