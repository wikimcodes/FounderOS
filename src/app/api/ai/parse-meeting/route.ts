import { NextRequest, NextResponse } from "next/server";
import { callAI, hasAIKey } from "@/lib/ai";
import { SYSTEM_PROMPT, meetingParserPrompt } from "@/ai/prompts";

export async function POST(req: NextRequest) {
  if (!hasAIKey()) {
    return NextResponse.json(
      { error: "No AI API key configured. Set OPENAI_API_KEY or ANTHROPIC_API_KEY in .env" },
      { status: 400 }
    );
  }

  const { notes } = await req.json();
  if (!notes) {
    return NextResponse.json({ error: "Notes are required" }, { status: 400 });
  }

  const prompt = meetingParserPrompt(notes);
  const response = await callAI([
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ]);

  // Try to parse JSON from the response
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return NextResponse.json(parsed);
    }
  } catch {
    // If parsing fails, return raw response
  }

  return NextResponse.json({ raw: response });
}
