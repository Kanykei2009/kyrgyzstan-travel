import { NextResponse } from "next/server";
import { getDataMode } from "@/lib/database/config";
import { getAIService } from "@/lib/ai/service";

/** Reports what is actually in use. Env variables alone do not mean a service is connected. */
export function GET() {
  const ai = getAIService();
  return NextResponse.json({
    ok: true,
    data: { source: "demo", supabaseConfigured: getDataMode() === "supabase", adapterImplemented: false },
    ai: { engine: ai.name, live: ai.isLive },
  });
}
