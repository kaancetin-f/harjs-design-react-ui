import assert from "node:assert/strict";
import { test } from "node:test";
import {
  clampTourStep,
  getScrollOffsetToReveal,
  getTourNavState,
  getTourStorageKey,
  isOverflowScrollable,
  parseTourSeen,
  shouldAutoOpenTour,
  TOUR_SEEN_VALUE,
} from "./helpers.ts";

test("clampTourStep adımı geçerli aralıkta tutar", () => {
  assert.equal(clampTourStep(-1, 3), 0);
  assert.equal(clampTourStep(9, 3), 2);
  assert.equal(clampTourStep(1.8, 3), 1);
  assert.equal(clampTourStep(Number.NaN, 3), 0);
  assert.equal(clampTourStep(2, 0), 0);
});

test("getTourNavState ilk, orta ve son adımın düğmelerini belirler", () => {
  const first = getTourNavState(0, 3);
  const last = getTourNavState(2, 3);

  assert.deepEqual([first.showPrevious, first.showNext, first.showSkip, first.showFinish], [false, true, true, false]);
  assert.deepEqual([last.showPrevious, last.showNext, last.showSkip, last.showFinish], [true, false, false, true]);
  assert.equal(getTourNavState(0, 0).showFinish, false);
});

test("görülmüş tur once açıkken yeniden açılmaz", () => {
  assert.equal(parseTourSeen(TOUR_SEEN_VALUE), true);
  assert.equal(parseTourSeen(null), false);
  assert.equal(shouldAutoOpenTour({ once: true, seen: true }), false);
  assert.equal(shouldAutoOpenTour({ once: false, seen: true }), true);
  assert.equal(getTourStorageKey("giris"), "har-tour::giris");
});

test("isOverflowScrollable yalnız taşan ve kaydırılabilen kutuda true döner", () => {
  assert.equal(isOverflowScrollable("hidden", "auto", 100, 300, 100, 200), true);
  assert.equal(isOverflowScrollable("hidden", "hidden", 100, 300, 100, 200), false);
  assert.equal(isOverflowScrollable("auto", "auto", 100, 200, 100, 200), false);
});

test("getScrollOffsetToReveal görünen hedefte kaydırmaz, dışarıdakini ortalar", () => {
  assert.equal(getScrollOffsetToReveal(50, 20, 0, 200, 40, 10), 40);
  assert.equal(getScrollOffsetToReveal(300, 20, 0, 200, 0, 10), 210);
  assert.equal(getScrollOffsetToReveal(300, 400, 0, 200, 0, 10), 290);
});
