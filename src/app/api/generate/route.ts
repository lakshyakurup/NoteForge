import { NextRequest, NextResponse } from "next/server";
import {
  generateQuiz,
  generateConceptBreakdown,
  generateRevisionPack,
  generateSummary,
  explainTerm,
  generateStudyPlan,
  hasAIKey,
} from "@/lib/ai";
import { generateBodySchema } from "@/lib/schemas";
import { getDemoResult } from "@/lib/demo-data";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = generateBodySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().formErrors.join(", ") || "Invalid body" },
        { status: 400 }
      );
    }

    const { notes, mode, term, count, days } = parsed.data;

    // Force demo mode or no keys → always return demo (never hard-fail for users)
    const forceDemo =
      process.env.NEXT_PUBLIC_DEMO_MODE === "true" || !hasAIKey();

    if (forceDemo) {
      return NextResponse.json({
        ...getDemoResult(mode, term),
        _demo: true,
        _reason: !hasAIKey()
          ? "No AI API key configured — using demo content"
          : "Demo mode enabled",
      });
    }

    let data: unknown;

    try {
      switch (mode) {
        case "quiz":
          data = { questions: await generateQuiz(notes, count ?? 8) };
          break;
        case "concepts":
          data = { concepts: await generateConceptBreakdown(notes) };
          break;
        case "revision":
          data = await generateRevisionPack(notes);
          break;
        case "summary":
          data = await generateSummary(notes);
          break;
        case "explain":
          if (!term?.trim()) {
            return NextResponse.json(
              { error: "term is required for explain mode" },
              { status: 400 }
            );
          }
          data = await explainTerm(notes, term.trim());
          break;
        case "plan":
          data = await generateStudyPlan(notes, days ?? 5);
          break;
        default:
          return NextResponse.json({ error: "Unknown mode" }, { status: 400 });
      }
    } catch (aiErr: unknown) {
      // Graceful degradation: if AI blows up, still give the user something useful
      console.error("[NoteForge AI fallback]", aiErr);
      return NextResponse.json({
        ...getDemoResult(mode, term),
        _demo: true,
        _reason: "AI call failed — served demo content so you can keep studying",
      });
    }

    return NextResponse.json(data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to generate content";
    console.error("[NoteForge API]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
