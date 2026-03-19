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

  const proposal = await prisma.innovationProposal.update({
    where: { id },
    data: {
      ...(body.title !== undefined && { title: body.title.trim() }),
      ...(body.problem !== undefined && { problem: body.problem.trim() }),
      ...(body.approach !== undefined && { approach: body.approach.trim() }),
      ...(body.targetGroup !== undefined && { targetGroup: body.targetGroup.trim() }),
      ...(body.expectedOutcome !== undefined && { expectedOutcome: body.expectedOutcome.trim() }),
      ...(body.resources !== undefined && { resources: body.resources.trim() }),
      ...(body.timeline !== undefined && { timeline: body.timeline.trim() }),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.projectId !== undefined && { projectId: body.projectId || null }),
    },
    include: {
      project: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(proposal);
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
  await prisma.innovationProposal.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
