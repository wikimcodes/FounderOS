import { NextRequest, NextResponse } from "next/server";
import { callAI, hasAIKey } from "@/lib/ai";
import { SYSTEM_PROMPT, decisionPrompt } from "@/ai/prompts";
import { fetchAllUrls } from "@/lib/fetch-url";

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

  // Fetch content from any URLs in the prompt
  const urlContents = await fetchAllUrls(prompt);

  const aiPrompt = decisionPrompt(prompt, urlContents.length > 0 ? urlContents : undefined);
  const response = await callAI([
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: aiPrompt },
  ]);

  return NextResponse.json({ response });
}
