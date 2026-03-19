import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { notifyTaskAssigned } from "@/lib/create-notification";

export async function PATCH(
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

  const existing = await prisma.task.findUnique({
    where: { id },
    select: { projectId: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data: Record<string, unknown> = {};
  if (title !== undefined) data.title = title.trim();
  if (description !== undefined) data.description = description?.trim() || null;
  if (status !== undefined) data.status = status;
  if (priority !== undefined) data.priority = priority;
  if (assigneeId !== undefined) data.assigneeId = assigneeId || null;
  if (dueDate !== undefined) data.dueDate = dueDate ? new Date(dueDate) : null;

  const oldTask = await prisma.task.findUnique({
    where: { id },
    select: { assigneeId: true, title: true },
  });

  const task = await prisma.task.update({
    where: { id },
    data,
    include: {
      assignee: {
        select: { id: true, name: true, avatar: true },
      },
    },
  });

  // Notify assignee if changed
  if (
    assigneeId &&
    assigneeId !== oldTask?.assigneeId &&
    assigneeId !== session.user.id
  ) {
    notifyTaskAssigned(
      assigneeId,
      task.title,
      existing.projectId
    ).catch(() => {});
  }

  // Recalculate project progress
  const tasks = await prisma.task.findMany({
    where: { projectId: existing.projectId },
    select: { status: true },
  });
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const progress = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  await prisma.project.update({
    where: { id: existing.projectId },
    data: { progress },
  });

  return NextResponse.json(task);
}
