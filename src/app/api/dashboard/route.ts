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
  const role = session.user.role;

  // Base stats
  const [memberCount, projectCount, innovationCount, assessmentAvg] =
    await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.innovation.count(),
      prisma.assessmentResponse.findMany({
        select: { scores: true },
      }),
    ]);

  // Calculate average assessment score
  let avgScore = 0;
  if (assessmentAvg.length > 0) {
    const allScores = assessmentAvg.flatMap((r) => {
      try {
        return JSON.parse(r.scores) as number[];
      } catch {
        return [];
      }
    });
    if (allScores.length > 0) {
      avgScore =
        allScores.reduce((sum, s) => sum + s, 0) / allScores.length;
    }
  }

  // Recent posts (latest 3)
  const recentPosts = await prisma.post.findMany({
    take: 3,
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true } },
      _count: { select: { comments: true } },
    },
  });

  // Recent activity (mixed: posts, comments, submissions, innovations)
  const [latestPosts, latestComments, latestSubmissions, latestInnovations] =
    await Promise.all([
      prisma.post.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          createdAt: true,
          author: { select: { name: true } },
        },
      }),
      prisma.comment.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          content: true,
          createdAt: true,
          author: { select: { name: true } },
          post: { select: { title: true } },
        },
      }),
      prisma.submission.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          createdAt: true,
          submitter: { select: { name: true } },
        },
      }),
      prisma.innovation.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          createdAt: true,
          author: { select: { name: true } },
        },
      }),
    ]);

  // Merge and sort recent activity
  const activities = [
    ...latestPosts.map((p) => ({
      type: "post" as const,
      text: `${p.author.name} สร้างกระทู้ "${p.title}"`,
      createdAt: p.createdAt,
    })),
    ...latestComments.map((c) => ({
      type: "comment" as const,
      text: `${c.author.name} แสดงความคิดเห็นใน "${c.post.title}"`,
      createdAt: c.createdAt,
    })),
    ...latestSubmissions.map((s) => ({
      type: "submission" as const,
      text: `${s.submitter.name} ส่งผลงาน "${s.title}"`,
      createdAt: s.createdAt,
    })),
    ...latestInnovations.map((i) => ({
      type: "innovation" as const,
      text: `${i.author.name} สร้างนวัตกรรม "${i.title}"`,
      createdAt: i.createdAt,
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 5);

  // Learning steps progress for the current user
  const userPosts = await prisma.post.count({ where: { authorId: userId } });
  const userProjects = await prisma.projectMember.count({
    where: { userId },
  });
  const userInnovations = await prisma.innovation.count({
    where: { authorId: userId },
  });
  const userAssessments = await prisma.assessmentResponse.count({
    where: { respondentId: userId },
  });
  const userCommunities = await prisma.communityMember.count({
    where: { userId },
  });
  const userSubmissions = await prisma.submission.count({
    where: { submitterId: userId },
  });

  const learningSteps = [
    {
      step: 1,
      name: "สร้างชุมชน",
      nameEn: "Community Building",
      description: "เข้าร่วมชุมชนและทำความรู้จักสมาชิก",
      status:
        userCommunities > 0
          ? "completed"
          : "not_started",
      link: "/community",
    },
    {
      step: 2,
      name: "แบ่งปันความรู้",
      nameEn: "Knowledge Sharing",
      description: "สร้างกระทู้และแบ่งปันความรู้ในชุมชน",
      status:
        userPosts >= 2
          ? "completed"
          : userPosts > 0
            ? "in_progress"
            : "not_started",
      link: "/community/forum",
    },
    {
      step: 3,
      name: "ระบุโครงการ",
      nameEn: "Project Identification",
      description: "สร้างหรือเข้าร่วมโครงการ PBL",
      status:
        userProjects > 0 ? "completed" : "not_started",
      link: "/projects",
    },
    {
      step: 4,
      name: "พัฒนานวัตกรรม",
      nameEn: "Innovation Development",
      description: "พัฒนาผลงานนวัตกรรมจากโครงการ",
      status:
        userInnovations > 0
          ? "completed"
          : userSubmissions > 0
            ? "in_progress"
            : "not_started",
      link: "/innovations",
    },
    {
      step: 5,
      name: "นำเสนอและประเมิน",
      nameEn: "Presentation & Evaluation",
      description: "นำเสนอผลงานและรับการประเมิน",
      status:
        userAssessments > 0 ? "completed" : "not_started",
      link: "/assessments",
    },
    {
      step: 6,
      name: "สะท้อนและปรับปรุง",
      nameEn: "Reflection & Improvement",
      description: "ทบทวนผลงานและปรับปรุงพัฒนา",
      status:
        userAssessments > 0 && userInnovations > 0
          ? "completed"
          : "not_started",
      link: "/community/knowledge",
    },
  ];

  // Instructor/admin extra data
  let instructorData = null;
  if (["instructor", "expert", "admin"].includes(role)) {
    const studentsByUniversity = await prisma.user.groupBy({
      by: ["universityId"],
      where: { role: "student" },
      _count: { id: true },
    });

    const universities = await prisma.university.findMany({
      select: { id: true, shortName: true },
    });

    const uniMap = new Map(universities.map((u) => [u.id, u.shortName]));

    instructorData = {
      studentsByUniversity: studentsByUniversity.map((g) => ({
        university: uniMap.get(g.universityId) || g.universityId,
        count: g._count.id,
      })),
      totalStudents: await prisma.user.count({ where: { role: "student" } }),
      totalAssessmentResponses: assessmentAvg.length,
    };
  }

  return NextResponse.json({
    stats: {
      memberCount,
      projectCount,
      innovationCount,
      avgScore: Number(avgScore.toFixed(2)),
    },
    recentPosts: recentPosts.map((p) => ({
      id: p.id,
      title: p.title,
      author: p.author.name,
      commentCount: p._count.comments,
      createdAt: p.createdAt,
    })),
    activities,
    learningSteps,
    instructorData,
  });
}
