import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addTags,
  getTagKeys,
  highlightAfterRemoval,
  moveHighlight,
  removeTag,
  splitTags,
  updateTag,
} from "./helpers.ts";

test("splitTags metni ayırıcıya ve satır sonuna göre böler", () => {
  assert.deepEqual(splitTags("a,b", ","), ["a", "b"]);
  assert.deepEqual(splitTags("a,", ","), ["a", ""]);
  assert.deepEqual(splitTags("a\r\nb\nc", ","), ["a", "b", "c"]);
  assert.deepEqual(splitTags("a.b", "."), ["a", "b"]);
  assert.deepEqual(splitTags("abc", ","), ["abc"]);
  assert.deepEqual(splitTags("abc", ""), ["abc"]);
});

test("splitTags RegExp ayırıcıda yakalama grubunu etikete çevirmez ve lastIndex taşımaz", () => {
  assert.deepEqual(splitTags("a;b,c", /[;,]/), ["a", "b", "c"]);
  assert.deepEqual(splitTags("a;b,c", /(;)|(,)/), ["a", "b", "c"]);

  const global = /,/g;
  assert.deepEqual(splitTags("a,b", global), ["a", "b"]);
  assert.deepEqual(splitTags("a,b", global), ["a", "b"]);
});

test("addTags boşlukları temizler, boş adayları atlar", () => {
  const result = addTags(["a"], [" b ", "", "  "]);
  assert.deepEqual(result, { tags: ["a", "b"], added: ["b"], rejected: [] });
});

test("addTags ekleme yoksa aynı diziyi döner", () => {
  const tags = ["a"];
  assert.equal(addTags(tags, ["a"]).tags, tags);
});

test("addTags tekrarları (aynı yapıştırma içindekiler dahil) reddeder", () => {
  const result = addTags(["a"], ["a", "b", "b"]);
  assert.deepEqual(result.tags, ["a", "b"]);
  assert.deepEqual(result.rejected, [
    { value: "a", reason: "duplicate" },
    { value: "b", reason: "duplicate" },
  ]);
  assert.deepEqual(addTags(["a"], ["a"], { duplicates: true }).tags, ["a", "a"]);
});

test("addTags max sınırında durur, overflow ile aşar", () => {
  const result = addTags(["a"], ["b", "c"], { max: 2 });
  assert.deepEqual(result.tags, ["a", "b"]);
  assert.deepEqual(result.rejected, [{ value: "c", reason: "max" }]);
  assert.deepEqual(addTags(["a"], ["b", "c"], { max: 2, overflow: true }).tags, ["a", "b", "c"]);
});

test("addTags sanitize sonucunu doğrular, maxLength'i uygular", () => {
  const rules = {
    sanitize: (value: string) => value.trim().toLowerCase(),
    validate: (value: string) => value.length >= 3,
    maxLength: 5,
  };
  const result = addTags([], [" React ", "ab", "typescript"], rules);
  assert.deepEqual(result.tags, ["react"]);
  assert.deepEqual(result.rejected, [
    { value: "ab", reason: "invalid" },
    { value: "typescript", reason: "invalid" },
  ]);
});

test("updateTag değiştirir, boş değerde siler, geçersizde korur", () => {
  const tags = ["a", "b"];
  assert.deepEqual(updateTag(tags, 0, " c "), { tags: ["c", "b"] });
  assert.deepEqual(updateTag(tags, 0, " "), { tags: ["b"] });
  assert.equal(updateTag(tags, 0, "a").tags, tags);
  assert.deepEqual(updateTag(tags, 0, "b"), { tags, rejection: { value: "b", reason: "duplicate" } });
  assert.equal(updateTag(tags, 5, "x").tags, tags);
});

test("updateTag max dolu olsa da düzenlemeye izin verir", () => {
  assert.deepEqual(updateTag(["a", "b"], 1, "c", { max: 2 }).tags, ["a", "c"]);
});

test("moveHighlight oklarla gezer, sondan sağa gidince metne döner", () => {
  assert.equal(moveHighlight("ArrowLeft", null, 3), 2);
  assert.equal(moveHighlight("ArrowLeft", 0, 3), 0);
  assert.equal(moveHighlight("ArrowRight", 1, 3), 2);
  assert.equal(moveHighlight("ArrowRight", 2, 3), null);
  assert.equal(moveHighlight("ArrowRight", null, 3), undefined);
  assert.equal(moveHighlight("Home", 2, 3), 0);
  assert.equal(moveHighlight("End", 0, 3), 2);
  assert.equal(moveHighlight("Home", null, 3), undefined);
  assert.equal(moveHighlight("ArrowLeft", null, 0), undefined);
});

test("highlightAfterRemoval silinen etiketin komşusunu seçer", () => {
  assert.equal(highlightAfterRemoval("Backspace", 2, 2), 1);
  assert.equal(highlightAfterRemoval("Backspace", 0, 2), 0);
  assert.equal(highlightAfterRemoval("Delete", 1, 2), 1);
  assert.equal(highlightAfterRemoval("Delete", 2, 2), 1);
  assert.equal(highlightAfterRemoval("Delete", 0, 0), null);
});

test("removeTag ve getTagKeys", () => {
  assert.deepEqual(removeTag(["a", "b", "a"], 0), ["b", "a"]);
  assert.deepEqual(getTagKeys(["a", "b", "a"]), ["0-a", "0-b", "1-a"]);
});
