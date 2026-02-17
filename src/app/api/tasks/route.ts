import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const priority = searchParams.get("priority");
  const project = searchParams.get("project");

  const where: Record<string, string> = {};
  if (status) where.status = status;
  if (priority) where.priority = priority;
  if (project) where.project = project;

  const tasks = await prisma.task.findMany({
    where,
    orderBy: [{ createdAt: "desc" }],
  });
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const task = await prisma.task.create({
    data: {
      title: body.title,
      description: body.description || "",
      priority: body.priority || "medium",
      status: body.status || "todo",
      project: body.project || "",
      deadline: body.deadline || null,
    },
  });
  return NextResponse.json(task, { status: 201 });
}
