import { NextResponse } from "next/server";

/** Lightweight health check for Vercel / uptime monitors + in-app System tab */
export async function GET() {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const demo = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
  const provider = process.env.AI_PROVIDER || (hasGemini ? "gemini" : hasOpenAI ? "openai" : "none");

  return NextResponse.json(
    {
      ok: true,
      service: "noteforge",
      version: "1.1.0",
      demo,
      ai: {
        gemini: hasGemini,
        openai: hasOpenAI,
        provider,
        model:
          provider === "gemini"
            ? process.env.GEMINI_MODEL || "gemini-2.0-flash"
            : provider === "openai"
            ? process.env.OPENAI_MODEL || "gpt-4o-mini"
            : null,
        ready: demo || hasGemini || hasOpenAI,
        fallback: !hasGemini && !hasOpenAI,
      },
      features: {
        quiz: true,
        concepts: true,
        revision: true,
        summary: true,
        explain: true,
        plan: true,
        tutor: true,
        srs: true,
        exportPdf: true,
        history: true,
      },
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
