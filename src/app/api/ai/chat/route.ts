import { NextResponse } from "next/server";
import { z } from "zod";
import { getAIService } from "@/lib/ai/service";

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).min(1).max(30),
  prefs: z.record(z.string(), z.unknown()).optional(),
  locale: z.string().max(5).optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const service = getAIService();
  const res = await service.chat(parsed.data.messages, parsed.data.prefs as never, parsed.data.locale);
  return NextResponse.json({ ...res, engine: service.name, live: service.isLive });
}
