import assert from "node:assert/strict";
import { test } from "node:test";
import { clampRating, getCount, getItemFill, getItemValues, getNextRating } from "./helpers.ts";

const options = { count: 5, half: false, clear: false, rtl: false };

test("count: falls back to 5 and never drops below 1", () => {
  assert.equal(getCount(), 5);
  assert.equal(getCount(NaN), 5);
  assert.equal(getCount(0), 1);
  assert.equal(getCount(7.8), 7);
});

test("clamp: keeps the value between 0 and count", () => {
  assert.equal(clampRating(-1, 5), 0);
  assert.equal(clampRating(9, 5), 5);
  assert.equal(clampRating(3.7, 5), 3.7);
  assert.equal(clampRating(NaN, 5), 0);
});

test("item values: half splits an item in two", () => {
  assert.deepEqual(getItemValues(3, false), [3]);
  assert.deepEqual(getItemValues(1, true), [0.5, 1]);
});

test("fill: fills up to the value and fills the last item partially", () => {
  const fills = [1, 2, 3, 4, 5].map((item) => getItemFill(item, 3.7, "fill"));
  assert.deepEqual(fills, [100, 100, 100, 70, 0]);
  assert.equal(getItemFill(1, 0, "fill"), 0);
});

test("fill: single highlights only the item that holds the value", () => {
  const fills = [1, 2, 3, 4, 5].map((item) => getItemFill(item, 3, "single"));
  assert.deepEqual(fills, [0, 0, 100, 0, 0]);
  assert.equal(getItemFill(1, 0, "single"), 0);
});

test("keyboard: arrows move one step and stop at the limits", () => {
  assert.equal(getNextRating(3, "ArrowRight", options), 4);
  assert.equal(getNextRating(3, "ArrowDown", options), 4);
  assert.equal(getNextRating(3, "ArrowLeft", options), 2);
  assert.equal(getNextRating(3, "ArrowUp", options), 2);
  assert.equal(getNextRating(5, "ArrowRight", options), 5);
  assert.equal(getNextRating(1, "ArrowLeft", options), 1);
  assert.equal(getNextRating(0, "ArrowRight", options), 1);
  assert.equal(getNextRating(0, "ArrowLeft", options), 1);
});

test("keyboard: clear lets the value go back to 0", () => {
  assert.equal(getNextRating(1, "ArrowLeft", { ...options, clear: true }), 0);
});

test("keyboard: half moves by 0.5", () => {
  assert.equal(getNextRating(3, "ArrowRight", { ...options, half: true }), 3.5);
  assert.equal(getNextRating(0.5, "ArrowLeft", { ...options, half: true }), 0.5);
});

test("keyboard: values between steps snap to the nearest step", () => {
  assert.equal(getNextRating(3.7, "ArrowRight", options), 4);
  assert.equal(getNextRating(3.7, "ArrowLeft", options), 3);
});

test("keyboard: horizontal arrows are mirrored in RTL", () => {
  const rtl = { ...options, rtl: true };
  assert.equal(getNextRating(3, "ArrowRight", rtl), 2);
  assert.equal(getNextRating(3, "ArrowLeft", rtl), 4);
  assert.equal(getNextRating(3, "ArrowDown", rtl), 4);
});

test("keyboard: Home and End jump to the limits, other keys are ignored", () => {
  assert.equal(getNextRating(3, "Home", options), 1);
  assert.equal(getNextRating(3, "Home", { ...options, half: true }), 0.5);
  assert.equal(getNextRating(3, "End", options), 5);
  assert.equal(getNextRating(3, "Tab", options), undefined);
});
