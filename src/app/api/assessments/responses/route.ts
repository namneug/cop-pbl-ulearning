import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { assessmentId, scores, comment, targetId } = body;

  if (!assessmentId || !scores || !Array.isArray(scores)) {
    return NextResponse.json(
      { error: "assessmentId and scores array are required" },
      { status: 400 }
    );
  }

  // Validate all scores are 1-5
  if (scores.some((s: number) => s < 1 || s > 5 || !Number.isInteger(s))) {
    return NextResponse.json(
      { error: "All scores must be integers between 1 and 5" },
      { status: 400 }
    );
  }

  // Check if already responded (same assessmentId + respondentId + targetId)
  const existing = await prisma.assessmentResponse.findUnique({
    where: {
      assessmentId_respondentId_targetId: {
        assessmentId,
        respondentId: session.user.id,
        targetId: targetId || null,
      },
    },
  });

  if (existing) {
    // Update existing response
    const updated = await prisma.assessmentResponse.update({
      where: { id: existing.id },
      data: {
        scores: JSON.stringify(scores),
        comment: comment?.trim() || null,
      },
    });
    return NextResponse.json(updated);
  }

  const response = await prisma.assessmentResponse.create({
    data: {
      assessmentId,
      respondentId: session.user.id,
      targetId: targetId || null,
      scores: JSON.stringify(scores),
      comment: comment?.trim() || null,
    },
  });

  return NextResponse.json(response, { status: 201 });
}

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const assessmentId = searchParams.get("assessmentId");

  if (!assessmentId) {
    return NextResponse.json(
      { error: "assessmentId is required" },
      { status: 400 }
    );
  }

  // Check if current user already responded (for non-target assessments)
  const myResponse = await prisma.assessmentResponse.findFirst({
    where: {
      assessmentId,
      respondentId: session.user.id,
    },
  });

  return NextResponse.json({ myResponse });
}
