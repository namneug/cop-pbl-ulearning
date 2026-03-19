import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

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
  const { content, color, category } = body;

  const idea = await prisma.idea.update({
    where: { id },
    data: {
      ...(content !== undefined && { content: content.trim() }),
      ...(color !== undefined && { color }),
      ...(category !== undefined && { category }),
    },
    include: {
      author: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(idea);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  await prisma.idea.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
