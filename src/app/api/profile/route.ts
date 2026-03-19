import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const [user, postCount, commentCount, innovationCount, projectCount, submissionCount, assessmentCount] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        include: { university: { select: { name: true, shortName: true } } },
      }),
      prisma.post.count({ where: { authorId: userId } }),
      prisma.comment.count({ where: { authorId: userId } }),
      prisma.innovation.count({ where: { authorId: userId } }),
      prisma.projectMember.count({ where: { userId } }),
      prisma.submission.count({ where: { submitterId: userId } }),
      prisma.assessmentResponse.count({ where: { respondentId: userId } }),
    ]);

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Recent innovations
  const recentInnovations = await prisma.innovation.findMany({
    where: { authorId: userId },
    take: 5,
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, category: true, votes: true, createdAt: true },
  });

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      studentId: user.studentId,
      role: user.role,
      avatar: user.avatar,
      university: user.university,
      createdAt: user.createdAt,
    },
    stats: {
      posts: postCount,
      comments: commentCount,
      innovations: innovationCount,
      projects: projectCount,
      submissions: submissionCount,
      assessments: assessmentCount,
    },
    recentInnovations,
  });
}
