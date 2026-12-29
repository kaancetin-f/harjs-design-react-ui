import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedAttribute, isAllowedTag, isDroppedTag, isSafeUrl } from "./sanitize.ts";

test("isSafeUrl script çalıştıran adresleri reddeder", () => {
  assert.equal(isSafeUrl("javascript:alert(1)"), false);
  assert.equal(isSafeUrl("  JaVaScRiPt:alert(1)"), false);
  assert.equal(isSafeUrl("java\n\tscript:alert(1)"), false);
  assert.equal(isSafeUrl("\u0001javascript:alert(1)"), false);
  assert.equal(isSafeUrl("vbscript:msgbox(1)"), false);
  assert.equal(isSafeUrl("data:text/html,<script>alert(1)</script>"), false);
  assert.equal(isSafeUrl("data:text/html,x", true), false);
});

test("isSafeUrl olağan adresleri geçirir", () => {
  ["https://harjs.design", "//harjs.design", "/docs?a=b:c", "#bolum", "mailto:a@b.co", "tel:+90", ""].forEach((url) =>
    assert.equal(isSafeUrl(url), true, url),
  );
  assert.equal(isSafeUrl("data:image/png;base64,AAAA", true), true);
  assert.equal(isSafeUrl("data:image/png;base64,AAAA"), false);
  assert.equal(isSafeUrl("blob:https://harjs.design/1", true), true);
});

test("isAllowedAttribute olay niteliklerini ve güvensiz adresleri eler", () => {
  assert.equal(isAllowedAttribute("img", "onerror", "alert(1)"), false);
  assert.equal(isAllowedAttribute("a", "href", "javascript:alert(1)"), false);
  assert.equal(isAllowedAttribute("img", "name", "body"), false);
  assert.equal(isAllowedAttribute("a", "name", "bolum"), true);
  assert.equal(isAllowedAttribute("span", "data-tag", "Kaan"), true);
  assert.equal(isAllowedAttribute("p", "style", "text-align: center"), true);
});

test("etiket listeleri çakışmaz", () => {
  ["p", "ul", "table", "img", "a"].forEach((tag) => assert.equal(isAllowedTag(tag), true, tag));
  ["script", "iframe", "svg", "style"].forEach((tag) => {
    assert.equal(isDroppedTag(tag), true, tag);
    assert.equal(isAllowedTag(tag), false, tag);
  });
});
