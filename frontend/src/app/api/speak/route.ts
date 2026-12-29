import { createLimiter } from "@/features/chat/limiter";
import { handleSpeak } from "@/features/voice/handlers";

export const runtime = "nodejs";

const allow = createLimiter(8, Number(process.env.SARVAM_VOICE_DAILY_LIMIT) || 100);

export async function POST(request: Request) {
  const refusal = allow();
  if (refusal) return Response.json({ error: refusal }, { status: 429 });
  return handleSpeak(request, process.env.SARVAM_API_KEY);
}
