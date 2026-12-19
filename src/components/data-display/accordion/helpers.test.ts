import { test } from "node:test";
import assert from "node:assert/strict";
import { toggleKey } from "./helpers.ts";

test("toggleKey tekli modda diğerlerini kapatır", () => {
  assert.deepEqual(toggleKey(["a"], "b", false), ["b"]);
  assert.deepEqual(toggleKey(["a"], "a", false), []);
});

test("toggleKey çoklu modda ekler ve çıkarır", () => {
  assert.deepEqual(toggleKey(["a"], "b", true), ["a", "b"]);
  assert.deepEqual(toggleKey(["a", "b"], "a", true), ["b"]);
});
