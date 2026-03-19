import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      author: {
        include: { university: true },
      },
      _count: { select: { comments: true } },
    },
  });
  return NextResponse.json(posts);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, content, category } = body;

  if (!title?.trim() || !content?.trim()) {
    return NextResponse.json(
      { error: "Title and content are required" },
      { status: 400 }
    );
  }

  // Find the first community (we only have one)
  const community = await prisma.community.findFirst();
  if (!community) {
    return NextResponse.json(
      { error: "No community found" },
      { status: 500 }
    );
  }

  const post = await prisma.post.create({
    data: {
      title: title.trim(),
      content: content.trim(),
      category: category || "general",
      authorId: session.user.id,
      communityId: community.id,
    },
    include: {
      author: {
        include: { university: true },
      },
      _count: { select: { comments: true } },
    },
  });

  return NextResponse.json(post, { status: 201 });
}
