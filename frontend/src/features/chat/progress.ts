import { characters } from "../library/catalog.ts";
import { TURNS, type Level } from "./contracts.ts";

export const PROGRESS_KEY = "plotbound:progress:v1";

/** level 2 means the reader has read the page; used counts answered messages at that level. */
export type Progress = Record<string, { level: Level; used: number }>;

export const fresh = { level: 1 as Level, used: 0 };
export const turnsLeft = (entry: { level: Level; used: number }) => Math.max(0, TURNS[entry.level] - entry.used);

export function parseProgress(raw: string | null): Progress {
  const result: Progress = {};
  try {
    const value = JSON.parse(raw ?? "{}") as Record<string, { level?: unknown; used?: unknown }>;
    for (const { id } of characters) {
      const entry = value?.[id];
      if (!entry) continue;
      const used = Number.isInteger(entry.used) ? Math.max(0, entry.used as number) : 0;
      result[id] = { level: entry.level === 2 ? 2 : 1, used };
    }
  } catch { /* Unreadable progress starts again. */ }
  return result;
}
