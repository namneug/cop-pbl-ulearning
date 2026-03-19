import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const university = searchParams.get("university");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};

  if (university) {
    where.university = { shortName: university };
  }

  if (search) {
    where.name = { contains: search };
  }

  const users = await prisma.user.findMany({
    where,
    include: {
      university: true,
      _count: { select: { posts: true } },
    },
    orderBy: { name: "asc" },
  });

  const members = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatar: u.avatar,
    universityName: u.university.name,
    universityShortName: u.university.shortName,
    postCount: u._count.posts,
  }));

  return NextResponse.json(members);
}
