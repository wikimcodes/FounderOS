import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const decisions = await prisma.decision.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(decisions);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const decision = await prisma.decision.create({
    data: {
      prompt: body.prompt,
      response: body.response,
    },
  });
  return NextResponse.json(decision, { status: 201 });
}
