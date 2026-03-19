import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const user = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      university: true,
      posts: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          _count: { select: { comments: true } },
        },
      },
      _count: { select: { posts: true, comments: true } },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    universityName: user.university.name,
    universityShortName: user.university.shortName,
    createdAt: user.createdAt,
    postCount: user._count.posts,
    commentCount: user._count.comments,
    recentPosts: user.posts,
  });
}
