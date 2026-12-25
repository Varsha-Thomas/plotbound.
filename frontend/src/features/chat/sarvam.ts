import { MAX_MESSAGE_LENGTH, type ChatRequest } from "./contracts.ts";
import { createPersonaPrompt } from "./personas.ts";

export const SARVAM_ENDPOINT = "https://api.sarvam.ai/v2/chat/completions";
export const SARVAM_MODEL = "sarvam-105b-conversations";

export class SarvamError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "SarvamError";
  }
}

export async function requestSarvamReply(
  request: ChatRequest,
  apiKey: string,
  fetcher: typeof fetch = fetch,
): Promise<string> {
  let response: Response;
  try {
    response = await fetcher(SARVAM_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        model: SARVAM_MODEL,
        messages: [{ role: "system", content: createPersonaPrompt(request) }, ...request.messages],
        temperature: 0.6,
        max_tokens: 320,
        stream: false,
      }),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
  } catch {
    throw new SarvamError(503, "Unable to reach Sarvam. Please try again.");
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new SarvamError(503, "The server's Sarvam key is invalid or lacks access. Check the configuration.");
    }
    if (response.status === 429) {
      throw new SarvamError(429, "Sarvam's rate limit was reached. Please try again shortly.");
    }
    throw new SarvamError(502, "Sarvam could not complete the conversation. Please try again.");
  }

  let data: unknown;
  try { data = await response.json(); }
  catch { throw new SarvamError(502, "Sarvam returned an invalid response."); }

  const content = (data as { choices?: { message?: { content?: unknown } }[] } | null)?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new SarvamError(502, "Sarvam returned an empty response.");
  }
  return content.trim().slice(0, MAX_MESSAGE_LENGTH);
}
