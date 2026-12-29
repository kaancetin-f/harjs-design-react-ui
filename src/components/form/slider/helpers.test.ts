import assert from "node:assert/strict";
import { test } from "node:test";
import {
  findThumb,
  fromPercent,
  getKeyTarget,
  getLastStep,
  getRange,
  moveThumb,
  normalizeValues,
  pickStacked,
  resolveScale,
  snap,
  toPercent,
} from "./helpers.ts";
import type { SliderCollision } from "./helpers.ts";

const scale = resolveScale();
const move = (collision: SliderCollision, gap = 0) => ({ ...scale, collision, gap });

test("resolveScale geçersiz ölçeği düzeltir", () => {
  assert.deepEqual(resolveScale(), { min: 0, max: 100, step: 1 });
  assert.deepEqual(resolveScale(10, 5, 0), { min: 10, max: 10, step: 1 });
});

test("snap değeri min'den başlayan adıma oturtur ve aralıkta tutar", () => {
  assert.equal(snap(47, resolveScale(0, 100, 10)), 50);
  assert.equal(snap(7, resolveScale(1, 10, 3)), 7);
  assert.equal(snap(-20, scale), 0);
  assert.equal(snap(140, scale), 100);
});

test("snap kayan nokta artığı bırakmaz", () => {
  assert.equal(snap(0.3, resolveScale(0, 1, 0.1)), 0.3);
  assert.equal(snap(0.7000001, resolveScale(0, 1, 0.1)), 0.7);
  assert.equal(snap(0.00000031, resolveScale(0, 1, 1e-7)), 3e-7);
});

test("getLastStep max adıma denk gelmiyorsa altındaki son adımı verir", () => {
  assert.equal(getLastStep(resolveScale(0, 10, 3)), 9);
  assert.equal(getLastStep(resolveScale(0, 1, 0.1)), 1);
  assert.equal(getLastStep(resolveScale(0, 0.3, 0.1)), 0.3);
  assert.equal(snap(10, resolveScale(0, 10, 3)), 9);
});

test("normalizeValues aralığa çeker ve sıralar", () => {
  assert.deepEqual(normalizeValues([120, -5, 40], scale), [0, 40, 100]);
  assert.deepEqual(normalizeValues([NaN], resolveScale(10, 20)), [10]);
});

test("toPercent ve fromPercent birbirinin tersidir", () => {
  const custom = resolveScale(-50, 50);
  assert.equal(toPercent(0, custom), 50);
  assert.equal(fromPercent(50, custom), 0);
  assert.equal(toPercent(5, resolveScale(5, 5)), 0);
});

test("getRange tek değerde origin'den, çoklu değerde uçlardan başlar", () => {
  assert.deepEqual(getRange([30], "start", scale), { start: 0, end: 30 });
  assert.deepEqual(getRange([30], "center", scale), { start: 30, end: 50 });
  assert.deepEqual(getRange([80], "center", scale), { start: 50, end: 80 });
  assert.deepEqual(getRange([30], "end", scale), { start: 30, end: 100 });
  assert.deepEqual(getRange([20, 50, 70], "start", scale), { start: 20, end: 70 });
});

test("findThumb en yakın tutamağı, üst üste binenlerde ilerleyebileni seçer", () => {
  assert.equal(findThumb([20, 80], 40), 0);
  assert.equal(findThumb([20, 80], 60), 1);
  assert.equal(findThumb([50, 50], 60), 1);
  assert.equal(findThumb([50, 50], 40), 0);
  assert.equal(findThumb([100, 100], 90), 0);
});

test("pickStacked üst üste binen tutamaklardan sürükleme yönündekini seçer", () => {
  assert.equal(pickStacked([100, 100], 1, 90), 0);
  assert.equal(pickStacked([0, 0], 0, 10), 1);
  assert.equal(pickStacked([50, 50], 1, 50), 1);
  assert.equal(pickStacked([20, 80], 0, 90), 0);
});

test("moveThumb none: tutamak komşusunu geçemez", () => {
  assert.deepEqual(moveThumb([20, 60], 0, 80, move("none")), { values: [60, 60], index: 0 });
  assert.deepEqual(moveThumb([20, 60], 0, 80, move("none", 10)), { values: [50, 60], index: 0 });
  assert.deepEqual(moveThumb([20, 60], 1, 0, move("none", 10)), { values: [20, 30], index: 1 });
});

test("moveThumb none: yer yoksa değer değişmez", () => {
  assert.deepEqual(moveThumb([0, 5], 0, 50, move("none", 10)), { values: [0, 5], index: 0 });
});

test("moveThumb push: komşusunu iter, sınırda durur", () => {
  assert.deepEqual(moveThumb([20, 60], 0, 80, move("push", 10)), { values: [80, 90], index: 0 });
  assert.deepEqual(moveThumb([20, 60], 0, 100, move("push", 10)), { values: [90, 100], index: 0 });
  assert.deepEqual(moveThumb([20, 40, 60], 2, 0, move("push", 5)), { values: [0, 5, 10], index: 2 });
});

test("moveThumb swap: tutamak komşusunun öbür yanına geçer", () => {
  assert.deepEqual(moveThumb([20, 60], 0, 80, move("swap")), { values: [60, 80], index: 1 });
  assert.deepEqual(moveThumb([20, 60], 1, 5, move("swap")), { values: [5, 20], index: 0 });
  assert.deepEqual(moveThumb([20, 60], 0, 40, move("swap")), { values: [40, 60], index: 0 });
});

test("moveThumb swap: aradaki farkı korur, sığmadığı yere girmez", () => {
  assert.deepEqual(moveThumb([20, 60], 0, 62, move("swap", 10)), { values: [60, 70], index: 1 });
  assert.deepEqual(moveThumb([20, 95], 0, 100, move("swap", 10)), { values: [85, 95], index: 0 });
});

test("getKeyTarget ok, sayfa ve uç tuşlarını çevirir", () => {
  assert.equal(getKeyTarget("ArrowRight", false, 50, scale), 51);
  assert.equal(getKeyTarget("ArrowRight", false, 50, scale, { rtl: true }), 49);
  assert.equal(getKeyTarget("ArrowUp", false, 50, scale, { rtl: true }), 51);
  assert.equal(getKeyTarget("ArrowLeft", true, 50, scale), 40);
  assert.equal(getKeyTarget("PageUp", false, 50, scale, { largeStep: 25 }), 75);
  assert.equal(getKeyTarget("Home", false, 50, scale), 0);
  assert.equal(getKeyTarget("End", false, 50, scale), 100);
  assert.equal(getKeyTarget("a", false, 50, scale), undefined);
});
