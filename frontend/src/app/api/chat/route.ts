import { handleChat } from "@/features/chat/request-handler";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleChat(request, process.env.SARVAM_API_KEY);
}
