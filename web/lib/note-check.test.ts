// Run: npm test   (Node 24 runs TypeScript directly)
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkNote, numbersIn } from "./note-check.ts";

const facts = ["Apo-Gabapentin", "Gabapentin · 800 mg · Tablet", "December 1, 2026", "Gabapentin 800 mg (Auro-Gabapentin)"];

test("numbersIn reads integers, decimals and French decimals", () => {
  assert.deepEqual(numbersIn("800 mg, 7.5 mL, 7,5 mL, on 2026-12-01"), ["800", "7.5", "7.5", "2026", "12", "1"]);
});

test("a note that only uses fact numbers passes", () => {
  const r = checkNote("Apo-Gabapentin 800 mg has been short since December 1, 2026. Call 811 for advice or 911 in an emergency.", facts);
  assert.deepEqual(r, { ok: true });
});

test("a made-up number fails", () => {
  const r = checkNote("Apo-Gabapentin 800 mg should be back in 3 weeks.", facts);
  assert.equal(r.ok, false);
  assert.match((r as { problems: string[] }).problems.join(), /numbers not in the facts: 3/);
});

test("a made-up strength fails", () => {
  const r = checkNote("You can take two 400 mg tablets instead.", facts);
  assert.equal(r.ok, false);
});

test("risk percentages are blocked", () => {
  const r = checkNote("There is a 2026% chance.", facts);
  assert.equal(r.ok, false);
});

test("a % strength from the facts is fine, a new % value is not", () => {
  const oil = ["Mineral Oil · 100 % · Liquid"];
  assert.deepEqual(checkNote("Mineral Oil 100 % is not short.", oil), { ok: true });
  assert.equal(checkNote("Mineral Oil 100 % has a 15 % risk.", oil).ok, false);
});

test("stockpiling advice fails in English", () => {
  for (const bad of ["You may want to stock up now.", "Buy extra while you can.", "Consider refill early to be safe."]) {
    assert.equal(checkNote(bad, facts).ok, false, bad);
  }
});

test("stockpiling advice fails in French", () => {
  for (const bad of ["Une bonne idée : stocker ce médicament.", "Pensez à faire des réserves.", "Vous pourriez acheter plus de comprimés.", "Il faut stocker ce médicament."]) {
    assert.equal(checkNote(bad, facts).ok, false, bad);
  }
});

test("telling people NOT to stockpile is fine", () => {
  for (const good of [
    "There is no need to buy extra.",
    "Please don't stock up; it makes shortages worse.",
    "Inutile d’en acheter plus.",
    "Pas besoin de faire des réserves.",
  ]) {
    assert.deepEqual(checkNote(good, facts), { ok: true }, good);
  }
});

test("empty and overly long notes fail", () => {
  assert.equal(checkNote("  ", facts).ok, false);
  assert.equal(checkNote("word ".repeat(400), facts).ok, false);
});
