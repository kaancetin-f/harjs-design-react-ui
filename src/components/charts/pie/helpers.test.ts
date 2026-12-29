import assert from "node:assert/strict";
import test from "node:test";
import { formatPercent, getConicGradient, getSlices } from "./helpers.ts";

test("getSlices değerleri toplam içindeki yüzdeye çevirir", () => {
  const slices = getSlices([
    { value: 30, text: "A" },
    { value: 90, text: "B" },
  ]);

  assert.deepEqual(
    slices.map((slice) => slice.percent),
    [25, 75],
  );
});

test("getSlices ondan fazla dilimde renkleri baştan kullanır", () => {
  const slices = getSlices(Array.from({ length: 12 }, (_, index) => ({ value: 1, text: `Öğe ${index}` })));

  assert.equal(slices[10].background, slices[0].background);
  assert.equal(slices[11].color, slices[1].color);
});

test("getSlices aynı metinlere benzersiz anahtar verir", () => {
  const keys = getSlices([
    { value: 1, text: "A" },
    { value: 2, text: "A" },
  ]).map((slice) => slice.key);

  assert.equal(new Set(keys).size, 2);
});

test("getConicGradient boş ya da sıfır toplamda undefined döner", () => {
  assert.equal(getConicGradient([]), undefined);
  assert.equal(getConicGradient(getSlices([{ value: 0, text: "A" }])), undefined);
});

test("getConicGradient dilimleri ardışık aralıklara dizer", () => {
  const gradient = getConicGradient(
    getSlices([
      { value: 1, text: "A" },
      { value: 3, text: "B" },
    ]),
  );

  assert.match(gradient ?? "", /var\(--yellow-300\) 0% 25%/);
  assert.match(gradient ?? "", /var\(--yellow-400\) 25% 100%/);
});

test("formatPercent en çok bir ondalık gösterir", () => {
  assert.equal(formatPercent(100 / 3), "33.3");
  assert.equal(formatPercent(25), "25");
});
