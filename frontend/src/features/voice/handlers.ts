import { characters } from "../library/catalog.ts";
import { languages, type Language } from "../chat/contracts.ts";

const MAX_SPEECH_CHARS = 700;
export const MAX_AUDIO_BYTES = 2_000_000;

const codes: Record<Language, string> = {
  en: "en-IN", ta: "ta-IN", tanglish: "ta-IN", hi: "hi-IN", bn: "bn-IN", te: "te-IN",
  mr: "mr-IN", gu: "gu-IN", kn: "kn-IN", ml: "ml-IN", pa: "pa-IN", od: "od-IN",
};

const voices: Record<string, string> = {
  elizabeth: "priya", darcy: "aditya", catherine: "kavya", heathcliff: "rahul",
  mina: "ishita", jane: "shreya", jo: "simran", holmes: "ratan", dorian: "kabir",
  jonathan: "amit", bessie: "pooja", meg: "neha", watson: "dev", henry: "shubh",
};

const isLanguage = (value: unknown): value is Language => languages.some(({ id }) => id === value);
const fail = (error: string, status: number) => Response.json({ error }, { status });
const missingKey = () => fail("Sarvam is not configured.", 503);

/** Reads a reply aloud with Sarvam Bulbul. */
export async function handleSpeak(request: Request, apiKey?: string, fetcher: typeof fetch = fetch): Promise<Response> {
  let input: { text?: unknown; characterId?: unknown; language?: unknown };
  try { input = await request.json(); } catch { return fail("Invalid request.", 400); }
  const { text, characterId, language } = input ?? {};
  if (typeof text !== "string" || !text.trim() || text.length > 2000 || !isLanguage(language)
    || !characters.some(({ id }) => id === characterId)) return fail("Invalid request.", 400);
  if (!apiKey?.trim()) return missingKey();
  try {
    const response = await fetcher("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": apiKey.trim(), "Content-Type": "application/json" },
      body: JSON.stringify({
        text: text.trim().slice(0, MAX_SPEECH_CHARS),
        language_code: codes[language],
        model: "bulbul:v3",
        speaker: voices[characterId as string] ?? "shubh",
        output_audio_codec: "mp3",
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) return fail("The voice is unavailable right now.", 502);
    const data = await response.json() as { audios?: unknown[] };
    const audio = data.audios?.[0];
    if (typeof audio !== "string") return fail("The voice is unavailable right now.", 502);
    return Response.json({ audio });
  } catch { return fail("The voice is unavailable right now.", 502); }
}

/** Turns a short recording into text with Sarvam Saaras. */
export async function handleListen(request: Request, apiKey?: string, fetcher: typeof fetch = fetch): Promise<Response> {
  if (Number(request.headers.get("content-length")) > MAX_AUDIO_BYTES + 10_000) return fail("That recording is too long.", 413);
  let form: FormData;
  try { form = await request.formData(); } catch { return fail("Invalid recording.", 400); }
  const file = form.get("file");
  const language = form.get("language");
  if (!(file instanceof Blob) || !file.size || !isLanguage(language)) return fail("Invalid recording.", 400);
  if (file.size > MAX_AUDIO_BYTES) return fail("That recording is too long.", 413);
  if (!apiKey?.trim()) return missingKey();

  const type = file.type.split(";")[0] || "audio/webm";
  const body = new FormData();
  body.set("file", new Blob([await file.arrayBuffer()], { type }), "speech." + (type.split("/")[1] || "webm"));
  body.set("model", "saaras:v4");
  // English is the menu default, so let Sarvam detect the language and write it in English letters.
  const latin = language === "en" || language === "tanglish";
  body.set("mode", latin ? "translit" : "transcribe");
  body.set("language_code", language === "en" ? "unknown" : codes[language]);
  try {
    const response = await fetcher("https://api.sarvam.ai/speech-to-text", {
      method: "POST", headers: { "api-subscription-key": apiKey.trim() }, body, signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) return fail("Could not hear that. Please try again.", 502);
    const data = await response.json() as { transcript?: unknown };
    if (typeof data.transcript !== "string" || !data.transcript.trim()) return fail("Could not hear any words. Please try again.", 422);
    return Response.json({ transcript: data.transcript.trim() });
  } catch { return fail("Could not hear that. Please try again.", 502); }
}
