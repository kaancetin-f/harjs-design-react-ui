import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ALIAS_ITEM_HEIGHT,
  calculateAliasPanelPosition,
  clampEditorHeight,
  DEFAULT_TOOLS,
  EDITOR_MIN_HEIGHT,
  escapeHtml,
  filterAliasItems,
  getAliasWindow,
  getCharacterCount,
  getInitials,
  getTriggerQuery,
  isEmptyHtml,
  resolveAliasTokenColors,
  resolveTaggedItems,
  resolveTools,
  scrollIndexIntoView,
  splitMatchParts,
  wrapIndex,
} from "./helpers.ts";

test("getTriggerQuery yalnız kelime başındaki tetikleyiciyi yakalar", () => {
  assert.deepEqual(getTriggerQuery("Selam @ay"), { atIndex: 6, query: "ay" });
  assert.equal(getTriggerQuery("kaan@ornek"), null);
  assert.equal(getTriggerQuery("@ayşe yılmaz"), null);
  assert.deepEqual(getTriggerQuery("#etiket", "#"), { atIndex: 0, query: "etiket" });
});

test("filterAliasItems büyük/küçük harfe bakmaz, listesiz çağrıda boş döner", () => {
  const people = [{ name: "Ayşe" }, { name: "Mehmet" }];

  assert.deepEqual(filterAliasItems(people, "name", "MEH"), [people[1]]);
  assert.equal(filterAliasItems(people, "name", " "), people);
  assert.deepEqual(filterAliasItems(undefined, "name", "a"), []);
});

test("splitMatchParts eşleşen parçayı ayırır", () => {
  assert.deepEqual(splitMatchParts("Mehmet", "hm"), [
    { text: "Me", match: false },
    { text: "hm", match: true },
    { text: "et", match: false },
  ]);
  assert.deepEqual(splitMatchParts("Ayşe", "x"), [{ text: "Ayşe", match: false }]);
});

test("getInitials ad ve soyadın baş harflerini alır", () => {
  assert.equal(getInitials("Zeynep Nur Demir"), "ZD");
  assert.equal(getInitials("Ali"), "AL");
  assert.equal(getInitials("  "), "?");
});

test("wrapIndex listenin sonundan başına döner", () => {
  assert.equal(wrapIndex(-1, 3), 2);
  assert.equal(wrapIndex(3, 3), 0);
  assert.equal(wrapIndex(1, 0), 0);
});

test("getAliasWindow yalnız görünen satırları açar", () => {
  assert.deepEqual(getAliasWindow(0, 0), { start: 0, end: 0, offsetTop: 0, height: 0 });

  const view = getAliasWindow(100, 20 * ALIAS_ITEM_HEIGHT);
  assert.equal(view.start, 16);
  assert.equal(view.end, 32);
  assert.equal(view.height, 100 * ALIAS_ITEM_HEIGHT);
});

test("scrollIndexIntoView görünen satırda kaydırmaz", () => {
  assert.equal(scrollIndexIntoView(0, 1, 200), 0);
  assert.equal(scrollIndexIntoView(0, 9, 200), 200);
  assert.equal(scrollIndexIntoView(200, 0, 200), 0);
});

test("calculateAliasPanelPosition altta yer yoksa üste açar", () => {
  const base = {
    iframe: { top: 0, left: 0 },
    panel: { width: 260, height: 200 },
    viewport: { width: 800, height: 600 },
  };

  assert.deepEqual(
    calculateAliasPanelPosition({ ...base, caret: { top: 100, left: 50, bottom: 120, height: 20 } }),
    { top: 128, left: 50, placement: "bottom" },
  );
  assert.deepEqual(
    calculateAliasPanelPosition({ ...base, caret: { top: 540, left: 700, bottom: 560, height: 20 } }),
    { top: 332, left: 532, placement: "top" },
  );
});

test("resolveAliasTokenColors palet rengini token'dan okur, özel rengi olduğu gibi kullanır", () => {
  const read = (name: string) => `oku(${name})`;

  assert.deepEqual(resolveAliasTokenColors("purple", read), {
    accent: "oku(--purple-500)",
    text: "oku(--purple-700)",
  });
  assert.deepEqual(resolveAliasTokenColors("tomato", read), { accent: "tomato", text: "tomato" });
});

const people = [
  { id: 1, name: "Ali Koç" },
  { id: 2, name: "Elif Kaya" },
];

test("resolveTools: true ve undefined bugünkü araçları verir, false boş döner", () => {
  assert.deepEqual(resolveTools(undefined), DEFAULT_TOOLS);
  assert.deepEqual(resolveTools(true), DEFAULT_TOOLS);
  assert.deepEqual(resolveTools(false), []);
  assert.deepEqual(resolveTools([]), []);
});

test("resolveTools: sıra korunur, yinelenen araç ve boşta kalan ayırıcı atılır", () => {
  assert.deepEqual(resolveTools(["divider", "link", "divider", "divider", "bold", "link", "divider"]), [
    "link",
    "divider",
    "bold",
  ]);
});

test("isEmptyHtml: yalnız boş etiket, boşluk ve sıfır genişlikli karakter boş sayılır", () => {
  for (const html of [undefined, "", "<br>", "<p><br></p>", "<div>&nbsp;</div>", "<p> \u200B</p>", "<ul><li><br></li></ul>"]) {
    assert.equal(isEmptyHtml(html), true, String(html));
  }
  for (const html of ["a", "<p>0</p>", '<p><img src="a.png"></p>', "<hr>", '<span data-tag="Ali">@Ali</span>']) {
    assert.equal(isEmptyHtml(html), false, html);
  }
});

test("getCharacterCount: görünmeyen karakterler sayılmaz, emoji tek karakterdir", () => {
  assert.equal(getCharacterCount("abc \u200B\n"), 4);
  assert.equal(getCharacterCount("👍"), 1);
  assert.equal(getCharacterCount(null), 0);
});

test("resolveTaggedItems: adlar öğelere eşlenir, yinelenen ve bilinmeyen ad atılır", () => {
  assert.deepEqual(resolveTaggedItems(["Elif Kaya", "Elif Kaya", "Yok"], people, "name", []), [people[1]]);
});

test("resolveTaggedItems: değişmeyen sonuçta aynı dizi döner, listeden düşen öğe korunur", () => {
  const previous = [people[0]];
  assert.equal(resolveTaggedItems(["Ali Koç"], people, "name", previous), previous);
  assert.equal(resolveTaggedItems(["Ali Koç"], [], "name", previous), previous);
  assert.deepEqual(resolveTaggedItems([], people, "name", previous), []);
});

test("escapeHtml ve clampEditorHeight", () => {
  assert.equal(escapeHtml(`<a b="c">'&`), "&lt;a b=&quot;c&quot;&gt;&#39;&amp;");
  assert.equal(clampEditorHeight(10), EDITOR_MIN_HEIGHT);
  assert.equal(clampEditorHeight(200.4), 200);
});
