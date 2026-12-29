import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getHandleRange,
  isAbsolute,
  isCollapsedAt,
  moveHandle,
  resolvePanels,
  setPanelSize,
  toPercent,
  toSize,
} from "./helpers.ts";
import type { SplitterConstraints, SplitterMetrics, SplitterSize } from "./helpers.ts";

const metrics: SplitterMetrics = { available: 1000, rem: 16, vw: 2000, vh: 500 };

const resolve = (
  constraints: SplitterConstraints[],
  sizes: (SplitterSize | undefined)[] = [],
  measured: SplitterMetrics | undefined = metrics,
) => resolvePanels(constraints, sizes, measured);

const sizesOf = (...args: Parameters<typeof resolve>) => resolve(...args).map((panel) => Math.round(panel.size * 100) / 100);

test("toPercent birimleri çevirir", () => {
  assert.equal(toPercent(25), 25);
  assert.equal(toPercent("25%"), 25);
  assert.equal(toPercent("250px", metrics), 25);
  assert.equal(toPercent("10rem", metrics), 16);
  assert.equal(toPercent("10vw", metrics), 20);
  assert.equal(toPercent("10vh", metrics), 5);
  assert.equal(toPercent("250px"), undefined);
  assert.equal(toPercent(undefined, metrics), undefined);
});

test("toSize paneli kendi biriminde yazar", () => {
  assert.equal(toSize(33.33333, false, metrics), 33.33);
  assert.equal(toSize(24, true, metrics), "240px");
  assert.equal(isAbsolute("240px"), true);
  assert.equal(isAbsolute("24%"), false);
  assert.equal(isAbsolute(24), false);
});

test("ölçüsüz paneller kalan alanı eşit paylaşır", () => {
  assert.deepEqual(sizesOf([{}, {}]), [50, 50]);
  assert.deepEqual(sizesOf([{}, {}, {}], [20]), [20, 40, 40]);
});

test("toplamı 100 olmayan ölçüler orantılanır", () => {
  assert.deepEqual(sizesOf([{}, {}], [50, 25]), [66.67, 33.33]);
  assert.deepEqual(sizesOf([{}, {}, {}], [50, 50]), [37.5, 37.5, 25]);
});

test("sabit birimli panel alan değişince ölçüsünü korur", () => {
  assert.deepEqual(sizesOf([{}, {}], ["250px", 75]), [25, 75]);
  assert.deepEqual(sizesOf([{}, {}], ["250px", 75], { ...metrics, available: 500 }), [50, 50]);
});

test("ölçülere sınırlar uygulanır", () => {
  assert.deepEqual(sizesOf([{ minSize: 30 }, {}], [10, 90]), [30, 70]);
  assert.deepEqual(sizesOf([{ maxSize: "400px" }, {}], [60, 40]), [40, 60]);
  assert.deepEqual(sizesOf([{ maxSize: 20 }, { minSize: 50 }, {}], [40, 20, 40]), [16.67, 50, 33.33]);
});

test("daraltılmış panel yüzdeler orantılanırken de daraltılmış kalır", () => {
  const panels = resolve([{ collapsible: true, collapsedSize: 5, minSize: 20 }, {}, {}], [5, 30, 30]);
  assert.equal(panels[0].collapsed, true);
  assert.deepEqual(
    panels.map((panel) => panel.size),
    [5, 47.5, 47.5],
  );
});

test("moveHandle iki komşu arasında alan taşır", () => {
  const panels = resolve([{}, {}, {}], [30, 30, 40]);
  assert.deepEqual(moveHandle(panels, 0, 10, true), [40, 20, 40]);
  assert.deepEqual(moveHandle(panels, 1, -10, true), [30, 20, 50]);
  assert.deepEqual(moveHandle(panels, 0, 0, true), [30, 30, 40]);
});

test("moveHandle sınıra dayanınca sıradaki paneli iter", () => {
  const panels = resolve([{ maxSize: 70 }, { minSize: 20 }, { minSize: 10 }], [30, 30, 40]);
  assert.deepEqual(moveHandle(panels, 0, 20, true), [50, 20, 30]);
  assert.deepEqual(moveHandle(panels, 0, 90, true), [70, 20, 10]);
  assert.deepEqual(moveHandle(panels, 1, -50, true), [0, 20, 80]);
});

test("moveHandle kilitli paneli atlar", () => {
  const panels = resolve([{}, { minSize: 20 }, { resizable: false }, {}], [25, 25, 25, 25]);
  assert.deepEqual(moveHandle(panels, 0, 15, true), [40, 20, 25, 15]);
});

test("sürüklemede panel yolun yarısında daralır ve açılır", () => {
  const constraints = [{ collapsible: true, collapsedSize: 4, minSize: 20 }, {}];
  const open = resolve(constraints, [30, 70]);
  assert.deepEqual(moveHandle(open, 0, -15, true), [20, 80]);
  assert.deepEqual(moveHandle(open, 0, -18, true), [4, 96]);
  assert.deepEqual(moveHandle(open, 0, -90, true), [4, 96]);

  const collapsed = resolve(constraints, [4, 96]);
  assert.deepEqual(moveHandle(collapsed, 0, 7, true), [4, 96]);
  assert.deepEqual(moveHandle(collapsed, 0, 8, true), [20, 80]);
  assert.deepEqual(moveHandle(collapsed, 0, 30, true), [34, 66]);
});

test("klavyede panel önce alt sınırda durur, sonraki adımda daralır", () => {
  const constraints = [{ collapsible: true, minSize: 20 }, {}];
  assert.deepEqual(moveHandle(resolve(constraints, [20.5, 79.5]), 0, -1, false), [20, 80]);
  assert.deepEqual(moveHandle(resolve(constraints, [20, 80]), 0, -1, false), [0, 100]);
  assert.deepEqual(moveHandle(resolve(constraints, [0, 100]), 0, 1, false), [20, 80]);
});

test("yer açılamıyorsa daraltılmış panel kapalı kalır", () => {
  const panels = resolve([{ collapsible: true, minSize: 30 }, { minSize: 80 }], [0, 100]);
  assert.deepEqual(moveHandle(panels, 0, 40, true), [0, 100]);
});

test("setPanelSize paneli daraltır ve açar", () => {
  const constraints = [{ collapsible: true, minSize: 20 }, {}, { collapsible: true, minSize: 10, resizable: false }];
  const panels = resolve(constraints, [30, 50, 20]);
  assert.deepEqual(setPanelSize(panels, 0, 0), [0, 80, 20]);
  assert.deepEqual(setPanelSize(panels, 2, 0), [30, 70, 0]);
  assert.deepEqual(setPanelSize(resolve(constraints, [0, 80, 20]), 0, 30), [30, 50, 20]);
  assert.deepEqual(setPanelSize(resolve(constraints, [30, 70, 0]), 2, 20), [30, 50, 20]);
});

test("tek panelde ölçü değişmez", () => {
  assert.deepEqual(setPanelSize(resolve([{ collapsible: true }]), 0, 0), [100]);
});

test("getHandleRange ulaşılabilir sınırları verir", () => {
  const panels = resolve([{ minSize: 10, maxSize: 60 }, { minSize: 20 }, { minSize: 30 }], [30, 30, 40]);
  assert.deepEqual(getHandleRange(panels, 0), { min: 10, max: 50 });
  assert.deepEqual(getHandleRange(resolve([{ collapsible: true, minSize: 10 }, {}], [30, 70]), 0), { min: 0, max: 100 });
});

test("isCollapsedAt yalnız daraltılabilen panelde çalışır", () => {
  const [collapsible, fixed] = resolve([{ collapsible: true, collapsedSize: 5 }, {}], [40, 60]);
  assert.equal(isCollapsedAt(collapsible, 5), true);
  assert.equal(isCollapsedAt(collapsible, 6), false);
  assert.equal(isCollapsedAt(fixed, 0), false);
});
