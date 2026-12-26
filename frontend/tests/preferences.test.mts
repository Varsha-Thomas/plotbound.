import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePreferences, toggleBook, selectCharacter } from "../src/features/library/preferences.ts";

test("invalid storage is handled safely", () => {
  const empty = { savedBooks: [], characterId: null };
  assert.deepEqual(parsePreferences("broken"), empty);
  assert.deepEqual(parsePreferences("null"), empty);
  assert.deepEqual(parsePreferences('{"savedBooks":["pride","nope"],"characterId":"sherlock"}'), { savedBooks: ["pride"], characterId: null });
});
test("saving a book is reversible and removing it clears its character", () => {
  const chosen = selectCharacter(parsePreferences(null), "darcy");
  assert.deepEqual(chosen, { savedBooks: ["pride"], characterId: "darcy" });
  assert.deepEqual(toggleBook(chosen, "pride"), { savedBooks: [], characterId: null });
  assert.deepEqual(toggleBook(chosen, "wuthering"), { savedBooks: ["pride", "wuthering"], characterId: "darcy" });
  assert.equal(selectCharacter(chosen, "unknown"), chosen);
});
