import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const tasks = await prisma.task.findMany({
    where: { projectId: id },
    orderBy: { order: "asc" },
    include: {
      assignee: {
        select: { id: true, name: true, avatar: true },
      },
    },
  });

  return NextResponse.json(tasks);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  const { title, description, status, priority, assigneeId, dueDate } = body;

  if (!title?.trim()) {
    return NextResponse.json(
      { error: "Title is required" },
      { status: 400 }
    );
  }

  // Get max order for the status column
  const maxOrder = await prisma.task.findFirst({
    where: { projectId: id, status: status || "todo" },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  const task = await prisma.task.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      status: status || "todo",
      priority: priority || "medium",
      assigneeId: assigneeId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      projectId: id,
      order: (maxOrder?.order ?? 0) + 1,
    },
    include: {
      assignee: {
        select: { id: true, name: true, avatar: true },
      },
    },
  });

  // Recalculate progress
  await recalculateProgress(id);

  return NextResponse.json(task, { status: 201 });
}

async function recalculateProgress(projectId: string) {
  const tasks = await prisma.task.findMany({
    where: { projectId },
    select: { status: true },
  });

  if (tasks.length === 0) return;

  const doneCount = tasks.filter((t) => t.status === "done").length;
  const progress = Math.round((doneCount / tasks.length) * 100);

  await prisma.project.update({
    where: { id: projectId },
    data: { progress },
  });
}
