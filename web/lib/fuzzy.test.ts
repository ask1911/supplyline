import assert from "node:assert/strict";
import { test } from "node:test";
import { baseName, editDistance, matchWords, wordsOf } from "./fuzzy.ts";

test("edit distance counts typos, including swapped letters", () => {
  assert.equal(editDistance("cetirizen", "cetirizine"), 2);
  assert.equal(editDistance("amoxicilin", "amoxicillin"), 1);
  assert.equal(editDistance("ibuporfen", "ibuprofen"), 1);
  assert.equal(editDistance("abc", "xyz123", 2), 3);
});

test("misspelled medicine names still match", () => {
  const cet = wordsOf("cetirizine hydrochloride");
  for (const typo of ["cetirizen", "cetirizin", "cetrizine", "setirizine", "cetiriz", "CÉTIRIZINE"]) {
    assert.ok(matchWords(typo, cet) > 0, typo);
  }
  assert.ok(matchWords("amoxicilin", wordsOf("amoxicillin")) > 0);
  assert.ok(matchWords("metforman", wordsOf("metformin hydrochloride")) > 0);
});

test("prefixes rank above typos", () => {
  assert.equal(matchWords("ce", wordsOf("cetirizine")), 3);
  assert.equal(matchWords("cetirizen", wordsOf("cetirizine")), 1);
});

test("short input is not fuzzy and unrelated names do not match", () => {
  assert.equal(matchWords("ca", wordsOf("cetirizine")), 0);
  assert.equal(matchWords("cetirizen", wordsOf("ceftriaxone")), 0);
  assert.equal(matchWords("tylenol", wordsOf("cetirizine")), 0);
});

test("every word of a multi-word query must match", () => {
  assert.ok(matchWords("apo gabapentn", wordsOf("apo-gabapentin gabapentin")) > 0);
  assert.equal(matchWords("apo cetirizine", wordsOf("apo-gabapentin gabapentin")), 0);
});

test("salt words are stripped to the plain medicine name", () => {
  assert.equal(baseName("CETIRIZINE HYDROCHLORIDE".toLowerCase()), "cetirizine");
  assert.equal(baseName("Chlorhydrate de cétirizine"), "cétirizine");
  assert.equal(baseName("Phénytoïne sodique"), "Phénytoïne");
  assert.equal(baseName("Maléate d'énalapril"), "énalapril");
  assert.equal(baseName("sodium chloride"), "sodium chloride");
  assert.equal(baseName("potassium chloride"), "potassium chloride");
});
