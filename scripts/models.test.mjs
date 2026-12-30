import { test } from "node:test";
import assert from "node:assert/strict";
import { statistics, breakdown } from "../src/features/activity/metrics.ts";
import { languageMix } from "../src/features/activity/languageMix.ts";

test("combined peaks and streaks are computed across aligned calendar days", () => {
  const days = [[93, 0], [4, 90], [0, 0], [0, 3]].map(
    ([Personal, Professional]) => ({
      Personal,
      Professional,
      Combined: Personal + Professional,
    }),
  );
  assert.equal(statistics(days, "Personal").peak, 93);
  assert.deepEqual(statistics(days, "Combined"), {
    active: 3, longest: 2, peak: 94, work: 93, personal: 97, total: 190,
  });
});

test("activity breakdown weights professional percentages by volume", () => {
  assert.deepEqual(
    breakdown("Combined", 80, [0, 20, 0, 0], [50, 0, 50, 0]),
    [40, 20, 40, 0],
  );
  assert.deepEqual(breakdown("Combined", 80, null, [50, 0, 50, 0]), [0, 0, 0, 0]);
});

test("combined language estimates merge shared languages before ranking", () => {
  const mix = languageMix({
    mode: "Combined",
    personal: 50,
    professional: 50,
    languages: ["Java", "Swift"],
  });
  assert.deepEqual(mix.map(([name, share]) => [name, Math.round(share * 1000)]),
    [["Java", 725], ["Swift", 250], ["Other", 25]]);
});

test("Languages ranks featured shares and keeps Other last even when largest", () => {
  const personal = (languages) => languageMix({
    mode: "Personal", personal: 1, professional: 0, languages,
  });
  const result = personal([
    "Swift", "Python", "Java", "Java", "TypeScript", "TypeScript",
    "TypeScript", "C#", "JavaScript", "Ruby", "CSS",
  ]);
  assert.deepEqual(result.map(([name, share]) => [name, Math.round(share * 11)]), [
    ["TypeScript", 3], ["Java", 2], ["Swift", 1], ["Python", 1], ["Other", 4],
  ]);
  assert.deepEqual(personal(["Ruby", "C#"]), [["Other", 1]]);
  assert.deepEqual(personal([]), []);
});
