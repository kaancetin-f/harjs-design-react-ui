import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCount, getInitials, splitAvatars } from "./helpers.ts";

test("getInitials ilk ve son kelimenin baş harflerini alır", () => {
  assert.equal(getInitials("Caner Şanlı"), "CŞ");
  assert.equal(getInitials("ali veli deli"), "AD");
  assert.equal(getInitials("kaan"), "K");
  assert.equal(getInitials("  "), "");
  assert.equal(getInitials(undefined), "");
  assert.equal(getInitials("işık"), "İ");
});

test("splitAvatars taşan sayıyı hesaplar", () => {
  assert.deepEqual(splitAvatars(6, 3), { visible: 3, overflow: 3 });
  assert.deepEqual(splitAvatars(2, 3), { visible: 2, overflow: 0 });
  assert.deepEqual(splitAvatars(4), { visible: 4, overflow: 0 });
});

test("formatCount yer tutucuyu doldurur", () => {
  assert.equal(formatCount("{0} kişi daha", 3), "3 kişi daha");
});
