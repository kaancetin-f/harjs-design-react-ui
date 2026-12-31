import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveLanguage } from "./LANGUAGE.ts";

const LANGUAGES = ["tr", "en"];

test("tanımlı dil olduğu gibi kalır", () => {
  assert.equal(resolveLanguage("en", LANGUAGES), "en");
  assert.equal(resolveLanguage("tr", LANGUAGES), "tr");
});

test("bölgeli kod dil koduna düşer", () => {
  assert.equal(resolveLanguage("en-US", LANGUAGES), "en");
  assert.equal(resolveLanguage("tr-TR", LANGUAGES), "tr");
});

test("metni olmayan ya da verilmeyen dil Türkçeye düşer", () => {
  assert.equal(resolveLanguage("de", LANGUAGES), "tr");
  assert.equal(resolveLanguage("de-AT", LANGUAGES), "tr");
  assert.equal(resolveLanguage(undefined, LANGUAGES), "tr");
});
