import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const sortBy = searchParams.get("sort") || "newest";

  const where = category && category !== "all" ? { category } : {};

  const orderBy =
    sortBy === "votes"
      ? { votes: "desc" as const }
      : { createdAt: "desc" as const };

  const innovations = await prisma.innovation.findMany({
    where,
    orderBy,
    include: {
      author: {
        select: {
          id: true,
          name: true,
          university: { select: { shortName: true } },
        },
      },
      project: { select: { id: true, name: true } },
      _count: { select: { showcaseComments: true, innovationVotes: true } },
    },
  });

  return NextResponse.json(innovations);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, description, category, imageUrl, videoUrl, projectId } = body;

  if (!title?.trim() || !description?.trim() || !category) {
    return NextResponse.json(
      { error: "Title, description, and category are required" },
      { status: 400 }
    );
  }

  const innovation = await prisma.innovation.create({
    data: {
      title: title.trim(),
      description: description.trim(),
      category,
      imageUrl: imageUrl?.trim() || null,
      videoUrl: videoUrl?.trim() || null,
      projectId: projectId || null,
      authorId: session.user.id,
    },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          university: { select: { shortName: true } },
        },
      },
      project: { select: { id: true, name: true } },
      _count: { select: { showcaseComments: true, innovationVotes: true } },
    },
  });

  return NextResponse.json(innovation, { status: 201 });
}
