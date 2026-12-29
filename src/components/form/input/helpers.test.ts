import { test } from "node:test";
import assert from "node:assert/strict";
import { convertToUpperCase } from "./helpers.ts";

test("convertToUpperCase Türkçe harfleri ASCII büyük harfe çevirir", () => {
  assert.equal(convertToUpperCase("çığ öşü abc"), "CIG OSU ABC");
  assert.equal(convertToUpperCase("react-19"), "REACT-19");
});
