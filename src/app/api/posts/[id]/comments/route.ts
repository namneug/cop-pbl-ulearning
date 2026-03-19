import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";
import { notifyPostComment } from "@/lib/create-notification";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { content } = await request.json();
  if (!content?.trim()) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  const comment = await prisma.comment.create({
    data: {
      content: content.trim(),
      authorId: session.user.id,
      postId: params.id,
    },
    include: {
      author: {
        include: { university: true },
      },
    },
  });

  // Notify post author about the comment
  const post = await prisma.post.findUnique({
    where: { id: params.id },
    select: { authorId: true, title: true },
  });
  if (post && post.authorId !== session.user.id) {
    notifyPostComment(
      post.authorId,
      session.user.name || "ผู้ใช้",
      post.title,
      params.id
    ).catch(() => {});
  }

  return NextResponse.json(comment, { status: 201 });
}
