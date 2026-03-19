import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const proposals = await prisma.innovationProposal.findMany({
    where: { authorId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      project: { select: { id: true, name: true } },
    },
  });
  return NextResponse.json(proposals);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    title,
    problem,
    approach,
    targetGroup,
    expectedOutcome,
    resources,
    timeline,
    status,
    projectId,
  } = body;

  if (!title?.trim()) {
    return NextResponse.json(
      { error: "Title is required" },
      { status: 400 }
    );
  }

  const proposal = await prisma.innovationProposal.create({
    data: {
      title: title.trim(),
      problem: problem?.trim() || "",
      approach: approach?.trim() || "",
      targetGroup: targetGroup?.trim() || "",
      expectedOutcome: expectedOutcome?.trim() || "",
      resources: resources?.trim() || "",
      timeline: timeline?.trim() || "",
      status: status || "draft",
      projectId: projectId || null,
      authorId: session.user.id,
    },
    include: {
      project: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(proposal, { status: 201 });
}
