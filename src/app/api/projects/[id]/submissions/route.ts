import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const submissions = await prisma.submission.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
    include: {
      submitter: {
        select: { id: true, name: true },
      },
    },
  });

  return NextResponse.json(submissions);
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
  const { title, description, fileUrl } = body;

  if (!title?.trim()) {
    return NextResponse.json(
      { error: "Title is required" },
      { status: 400 }
    );
  }

  // Get next version number
  const lastSubmission = await prisma.submission.findFirst({
    where: { projectId: id },
    orderBy: { version: "desc" },
    select: { version: true },
  });

  const submission = await prisma.submission.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      fileUrl: fileUrl?.trim() || null,
      version: (lastSubmission?.version ?? 0) + 1,
      projectId: id,
      submitterId: session.user.id,
    },
    include: {
      submitter: {
        select: { id: true, name: true },
      },
    },
  });

  return NextResponse.json(submission, { status: 201 });
}
