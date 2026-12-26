import { books, characters } from "./catalog.ts";

export const SHELF_KEY = "plotbound:shelf:v2";

export type Preferences = { savedBooks: string[]; characterId: string | null };

export const defaultPreferences: Preferences = { savedBooks: [], characterId: null };

export function parsePreferences(raw: string | null): Preferences {
  if (!raw) return defaultPreferences;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return defaultPreferences;
    const value = parsed as Record<string, unknown>;
    const saved = Array.isArray(value.savedBooks) ? value.savedBooks : [];
    return {
      savedBooks: books.filter((book) => saved.includes(book.id)).map((book) => book.id),
      characterId: characters.find((item) => item.id === value.characterId)?.id ?? null,
    };
  } catch {
    return defaultPreferences;
  }
}

export function toggleBook(preferences: Preferences, id: string): Preferences {
  if (!books.some((book) => book.id === id)) return preferences;
  if (!preferences.savedBooks.includes(id)) return { ...preferences, savedBooks: [...preferences.savedBooks, id] };
  const chosen = characters.find((item) => item.id === preferences.characterId);
  return {
    savedBooks: preferences.savedBooks.filter((item) => item !== id),
    characterId: chosen?.bookId === id ? null : preferences.characterId,
  };
}

export function selectCharacter(preferences: Preferences, id: string): Preferences {
  const character = characters.find((item) => item.id === id);
  if (!character) return preferences;
  const savedBooks = preferences.savedBooks.includes(character.bookId)
    ? preferences.savedBooks
    : [...preferences.savedBooks, character.bookId];
  return { savedBooks, characterId: id };
}
