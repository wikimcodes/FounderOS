import { NextRequest, NextResponse } from "next/server";
import { callAI, hasAIKey } from "@/lib/ai";
import { SYSTEM_PROMPT, decisionPrompt } from "@/ai/prompts";

export async function POST(req: NextRequest) {
  if (!hasAIKey()) {
    return NextResponse.json(
      { error: "No AI API key configured. Set OPENAI_API_KEY or ANTHROPIC_API_KEY in .env" },
      { status: 400 }
    );
  }

  const { prompt } = await req.json();
  if (!prompt) {
    return NextResponse.json({ error: "Decision prompt is required" }, { status: 400 });
  }

  const aiPrompt = decisionPrompt(prompt);
  const response = await callAI([
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: aiPrompt },
  ]);

  return NextResponse.json({ response });
}
