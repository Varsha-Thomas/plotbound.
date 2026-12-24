import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePreferences, toggleSaved, selectCharacter } from "../src/features/library/preferences.ts";

test("invalid storage is handled safely", () => {
  assert.deepEqual(parsePreferences("broken"), { saved: false, characterId: null });
  assert.deepEqual(parsePreferences('{"saved":true,"characterId":"unknown"}'), { saved: true, characterId: null });
  assert.deepEqual(parsePreferences("null"), { saved: false, characterId: null });
});
test("saving and removing a story is reversible", () => {
  const initial = parsePreferences(null);
  assert.equal(toggleSaved(initial).saved, true);
  assert.deepEqual(toggleSaved(toggleSaved(initial)), initial);
});
test("selecting a known character saves the book and supports switching", () => {
  const selected = selectCharacter(parsePreferences(null), "sherlock");
  assert.deepEqual(selected, { saved: true, characterId: "sherlock" });
  assert.deepEqual(selectCharacter(selected, "helen"), { saved: true, characterId: "helen" });
  assert.equal(selectCharacter(selected, "unknown"), selected);
});
