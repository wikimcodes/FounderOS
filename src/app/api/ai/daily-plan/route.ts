import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { callAI, hasAIKey } from "@/lib/ai";
import { SYSTEM_PROMPT, dailyPlanPrompt } from "@/ai/prompts";

export async function POST() {
  if (!hasAIKey()) {
    return NextResponse.json(
      { error: "No AI API key configured. Set OPENAI_API_KEY or ANTHROPIC_API_KEY in .env" },
      { status: 400 }
    );
  }

  const tasks = await prisma.task.findMany({
    where: { status: { not: "done" } },
    orderBy: { createdAt: "desc" },
  });

  const recentNotes = await prisma.note.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const prompt = dailyPlanPrompt({
    tasks: tasks.map((t) => ({
      title: t.title,
      priority: t.priority,
      status: t.status,
      deadline: t.deadline,
      project: t.project,
    })),
    recentNotes: recentNotes.map((n) => ({
      title: n.title,
      content: n.content,
    })),
  });

  const response = await callAI([
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: prompt },
  ]);

  return NextResponse.json({ plan: response });
}
