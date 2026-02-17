import { NextRequest, NextResponse } from "next/server";
import { callAI, hasAIKey } from "@/lib/ai";
import { SYSTEM_PROMPT, summarizePrompt } from "@/ai/prompts";

export async function POST(req: NextRequest) {
  if (!hasAIKey()) {
    return NextResponse.json(
      { error: "No AI API key configured. Set OPENAI_API_KEY or ANTHROPIC_API_KEY in .env" },
      { status: 400 }
    );
  }

  const { content } = await req.json();
  if (!content) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  const prompt = summarizePrompt(content);
  const response = await callAI([
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ]);

  return NextResponse.json({ summary: response });
}
