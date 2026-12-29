import assert from "node:assert/strict";
import { test } from "node:test";
import { areSameFiles, formatFileSize } from "./helpers.ts";

const fileOf = (name: string, content = "a", lastModified = 1) => new File([content], name, { lastModified });

test("areSameFiles ad, boyut ve değişiklik zamanını karşılaştırır", () => {
  assert.equal(areSameFiles([fileOf("a.txt")], [fileOf("a.txt")]), true);
  assert.equal(areSameFiles([fileOf("a.txt")], [fileOf("b.txt")]), false);
  assert.equal(areSameFiles([fileOf("a.txt")], [fileOf("a.txt", "abc")]), false);
  assert.equal(areSameFiles([fileOf("a.txt")], [fileOf("a.txt", "a", 2)]), false);
  assert.equal(areSameFiles([fileOf("a.txt")], []), false);
});

test("formatFileSize boyuta göre birim seçer", () => {
  assert.deepEqual(formatFileSize(512), { value: "512", unit: "B" });
  assert.deepEqual(formatFileSize(1536), { value: "1.50", unit: "KB" });
  assert.deepEqual(formatFileSize(20 * 1024), { value: "20.0", unit: "KB" });
  assert.deepEqual(formatFileSize(3 * 1024 * 1024), { value: "3.0", unit: "MB" });
});
