import { characters } from "../library/catalog.ts";

export const languages = [
  { id: "en", label: "English", instruction: "English" },
  { id: "ta", label: "தமிழ்", instruction: "natural Tamil" },
  { id: "tanglish", label: "Tanglish", instruction: "Tamil written in Latin script, naturally mixed with English" },
  { id: "hi", label: "हिन्दी", instruction: "natural Hindi" },
  { id: "bn", label: "বাংলা", instruction: "natural Bengali, written in its own script" },
  { id: "te", label: "తెలుగు", instruction: "natural Telugu, written in its own script" },
  { id: "mr", label: "मराठी", instruction: "natural Marathi, written in its own script" },
  { id: "gu", label: "ગુજરાતી", instruction: "natural Gujarati, written in its own script" },
  { id: "kn", label: "ಕನ್ನಡ", instruction: "natural Kannada, written in its own script" },
  { id: "ml", label: "മലയാളം", instruction: "natural Malayalam, written in its own script" },
  { id: "pa", label: "ਪੰਜਾਬੀ", instruction: "natural Punjabi, written in its own script" },
  { id: "od", label: "ଓଡ଼ିଆ", instruction: "natural Odia, written in its own script" },
] as const;

export type Language = (typeof languages)[number]["id"];
export type ChatMessage = { role: "user" | "assistant"; content: string };
export type ChatRequest = {
  characterId: string;
  language: Language;
  messages: ChatMessage[];
  level: Level;
};

export const MAX_MESSAGE_LENGTH = 1_000;
export const MAX_HISTORY = 9;
/** Messages a reader may send each character before and after reading the page. */
export const TURNS = { 1: 4, 2: 8 } as const;
export type Level = keyof typeof TURNS;

export function parseChatRequest(value: unknown): ChatRequest | null {
  if (!value || typeof value !== "object") return null;
  const input = value as Record<string, unknown>;
  const character = characters.find(({ id }) => id === input.characterId);
  const language = languages.find(({ id }) => id === input.language);
  if (!character || !language || !Array.isArray(input.messages) ||
      input.messages.length === 0 || input.messages.length > MAX_HISTORY) return null;
  const messages: ChatMessage[] = [];
  for (const [index, message] of input.messages.entries()) {
    if (!message || typeof message !== "object") return null;
    const { role, content } = message as Record<string, unknown>;
    const expectedRole: ChatMessage["role"] = index % 2 === 0 ? "user" : "assistant";
    if (role !== expectedRole ||
        typeof content !== "string" || !content.trim() || content.length > MAX_MESSAGE_LENGTH) return null;
    messages.push({ role: expectedRole, content: content.trim() });
  }
  if (messages.at(-1)?.role !== "user") return null;
  return { characterId: character.id, language: language.id, messages, level: input.level === 2 ? 2 : 1 };
}
