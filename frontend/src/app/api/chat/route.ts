import { createLimiter } from "@/features/chat/limiter";
import { handleChat } from "@/features/chat/request-handler";

export const runtime = "nodejs";

const allow = createLimiter(10, Number(process.env.SARVAM_DAILY_LIMIT) || 150);

export async function POST(request: Request) {
  const refusal = allow();
  if (refusal) return Response.json({ error: refusal }, { status: 429 });
  return handleChat(request, process.env.SARVAM_API_KEY);
}
