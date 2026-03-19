import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Only instructors, experts, and admins can view results
  const role = session.user.role;
  if (!["instructor", "expert", "admin"].includes(role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const assessmentId = searchParams.get("assessmentId");

  if (!assessmentId) {
    return NextResponse.json(
      { error: "assessmentId is required" },
      { status: 400 }
    );
  }

  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
  });

  if (!assessment) {
    return NextResponse.json(
      { error: "Assessment not found" },
      { status: 404 }
    );
  }

  const responses = await prisma.assessmentResponse.findMany({
    where: { assessmentId },
    include: {
      respondent: {
        select: { id: true, name: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  // Parse scores for each response
  const parsed = responses.map((r) => ({
    id: r.id,
    respondent: r.respondent,
    targetId: r.targetId,
    scores: JSON.parse(r.scores) as number[],
    comment: r.comment,
    createdAt: r.createdAt,
  }));

  // For innovation_scoring, also include target info
  let targets: { id: string; name: string }[] = [];
  if (assessment.type === "innovation_scoring") {
    const targetIds = Array.from(
      new Set(parsed.map((r) => r.targetId).filter(Boolean))
    ) as string[];
    if (targetIds.length > 0) {
      targets = await prisma.user.findMany({
        where: { id: { in: targetIds } },
        select: { id: true, name: true },
      });
    }
  }

  return NextResponse.json({
    assessment: {
      id: assessment.id,
      type: assessment.type,
      title: assessment.title,
      items: JSON.parse(assessment.items),
    },
    responses: parsed,
    targets,
  });
}
