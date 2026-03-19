import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      members: {
        include: {
          // We need user info — query separately since ProjectMember doesn't have user relation
        },
      },
      tasks: {
        orderBy: { order: "asc" },
        include: {
          assignee: {
            select: { id: true, name: true, avatar: true },
          },
        },
      },
      milestones: { orderBy: { dueDate: "asc" } },
      submissions: {
        orderBy: { createdAt: "desc" },
        include: {
          submitter: {
            select: { id: true, name: true },
          },
        },
      },
      _count: { select: { tasks: true, members: true } },
    },
  });

  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Fetch user info for project members
  const memberUserIds = project.members.map((m) => m.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: memberUserIds } },
    select: {
      id: true,
      name: true,
      avatar: true,
      role: true,
      university: { select: { shortName: true } },
    },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));
  const membersWithUsers = project.members.map((m) => ({
    ...m,
    user: userMap.get(m.userId) || null,
  }));

  return NextResponse.json({ ...project, members: membersWithUsers });
}
