import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      members: true,
      tasks: { select: { status: true } },
      milestones: { orderBy: { dueDate: "asc" } },
      _count: { select: { tasks: true, members: true } },
    },
  });
  return NextResponse.json(projects);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { name, description, startDate, endDate, memberIds, milestones } = body;

  if (!name?.trim() || !description?.trim()) {
    return NextResponse.json(
      { error: "Name and description are required" },
      { status: 400 }
    );
  }

  const project = await prisma.project.create({
    data: {
      name: name.trim(),
      description: description.trim(),
      ownerId: session.user.id,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      members: {
        create: [
          { userId: session.user.id, role: "owner" },
          ...(memberIds || [])
            .filter((id: string) => id !== session.user.id)
            .map((id: string) => ({ userId: id, role: "member" })),
        ],
      },
      milestones: milestones?.length
        ? {
            create: milestones.map(
              (m: { title: string; dueDate: string }) => ({
                title: m.title,
                dueDate: new Date(m.dueDate),
              })
            ),
          }
        : undefined,
    },
    include: {
      members: true,
      milestones: true,
      _count: { select: { tasks: true, members: true } },
    },
  });

  return NextResponse.json(project, { status: 201 });
}
