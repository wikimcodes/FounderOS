import { NextRequest, NextResponse } from "next/server";
import { callAI, hasAIKey } from "@/lib/ai";
import { PERSONAS, decisionRoomPrompt } from "@/ai/prompts";
import { extractUrls, fetchUrlContentServer } from "@/lib/fetch-url";

export async function POST(req: NextRequest) {
  if (!hasAIKey()) {
    return NextResponse.json(
      { error: "No AI API key configured. Set OPENAI_API_KEY or ANTHROPIC_API_KEY in .env" },
      { status: 400 }
    );
  }

  const { question, url } = await req.json();
  if (!question) {
    return NextResponse.json({ error: "Question is required" }, { status: 400 });
  }

  // Fetch website content server-side if URL provided
  let websiteContent: string | null = null;
  let fetchedUrl: string | null = null;

  // Check for URL in the dedicated field or in the question text
  const targetUrl = url?.trim() || extractUrls(question)[0] || null;

  if (targetUrl) {
    fetchedUrl = targetUrl;
    websiteContent = await fetchUrlContentServer(targetUrl);

    if (!websiteContent) {
      return NextResponse.json({
        error: `Could not fetch content from ${targetUrl}. Make sure the URL is accessible.`,
        fetchFailed: true,
      }, { status: 422 });
    }
  }

  // Generate response for each persona in parallel
  const userPrompt = decisionRoomPrompt(question, websiteContent);

  try {
    const personaResponses = await Promise.all(
      PERSONAS.map(async (persona) => {
        const response = await callAI([
          { role: "system", content: persona.systemPrompt },
          { role: "user", content: userPrompt },
        ]);
        return {
          name: persona.name,
          color: persona.color,
          description: persona.description,
          response,
        };
      })
    );

    return NextResponse.json({
      personas: personaResponses,
      fetchedUrl,
      hasWebsiteContent: !!websiteContent,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI request failed" },
      { status: 500 }
    );
  }
}
