import { characters } from "../library/catalog.ts";
import { MAX_MESSAGE_LENGTH, type ChatMessage } from "./contracts.ts";

export const HISTORY_KEY = "plotbound:chats:v1";
const KEPT = 30;

export function parseHistories(raw: string | null): Record<string, ChatMessage[]> {
  const result: Record<string, ChatMessage[]> = {};
  try {
    const value = JSON.parse(raw ?? "{}") as Record<string, unknown>;
    for (const { id } of characters) {
      const list = value?.[id];
      if (!Array.isArray(list)) continue;
      const kept: ChatMessage[] = [];
      for (const item of list) {
        const expected = kept.length % 2 === 0 ? "user" : "assistant";
        if (item?.role === expected && typeof item.content === "string" && item.content.length > 0
          && item.content.length <= MAX_MESSAGE_LENGTH) kept.push({ role: item.role, content: item.content });
      }
      // A reload while a reply was pending leaves a question behind; drop it so the next send stays valid.
      if (kept.length % 2) kept.pop();
      result[id] = kept.slice(-KEPT);
    }
  } catch { /* Unreadable chats start again. */ }
  return result;
}

export const serialiseHistories = (all: Record<string, ChatMessage[]>) =>
  JSON.stringify(Object.fromEntries(Object.entries(all).map(([id, list]) => [id, list.slice(-KEPT)])));
