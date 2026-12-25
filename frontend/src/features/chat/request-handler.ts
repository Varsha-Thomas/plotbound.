import { parseChatRequest } from "./contracts.ts";
import { requestSarvamReply, SarvamError } from "./sarvam.ts";

const MAX_BODY_BYTES = 32_000;

async function readLimitedBody(request: Request): Promise<string | null> {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    return body + decoder.decode();
  } catch { return null; }
  finally { reader.releaseLock(); }
}

export async function handleChat(request: Request, apiKey?: string, fetcher: typeof fetch = fetch): Promise<Response> {
  const body = await readLimitedBody(request);
  if (body === null) return Response.json({ error: "Invalid or oversized request." }, { status: 400 });
  let input: unknown;
  try { input = JSON.parse(body); }
  catch { return Response.json({ error: "Invalid JSON." }, { status: 400 }); }
  const chat = parseChatRequest(input);
  if (!chat) return Response.json({ error: "Invalid character, language or conversation history." }, { status: 400 });
  if (!apiKey?.trim()) {
    return Response.json({ error: "Sarvam is not configured. Set SARVAM_API_KEY in frontend/.env.local and restart the server." }, { status: 503 });
  }
  try {
    const reply = await requestSarvamReply(chat, apiKey.trim(), fetcher);
    return Response.json({ reply, provider: "Sarvam AI" });
  } catch (error) {
    if (error instanceof SarvamError) return Response.json({ error: error.message }, { status: error.status });
    return Response.json({ error: "Conversation failed. Please try again." }, { status: 500 });
  }
}
