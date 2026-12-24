import { characters } from "./catalog.ts";

export const SHELF_KEY = "plotbound:shelf:v1";

export type Preferences = {
  saved: boolean;
  characterId: string | null;
};

export const defaultPreferences: Preferences = { saved: false, characterId: null };

export function parsePreferences(raw: string | null): Preferences {
  if (!raw) return defaultPreferences;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultPreferences;
    const value = parsed as Record<string, unknown>;
    return {
      saved: value.saved === true,
      characterId:
        typeof value.characterId === "string" &&
        characters.some((character) => character.id === value.characterId)
          ? value.characterId
          : null,
    };
  } catch {
    return defaultPreferences;
  }
}

export function toggleSaved(preferences: Preferences): Preferences {
  return preferences.saved ? defaultPreferences : { ...preferences, saved: true };
}

export function selectCharacter(preferences: Preferences, id: string): Preferences {
  if (!characters.some((character) => character.id === id)) return preferences;
  return { ...preferences, saved: true, characterId: id };
}
