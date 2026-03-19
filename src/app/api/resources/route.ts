import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (type) where.type = type;
  if (search) where.title = { contains: search };

  const resources = await prisma.resource.findMany({
    where,
    include: {
      uploader: {
        include: { university: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(resources);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, description, type, url } = body;

  if (!title?.trim() || !type) {
    return NextResponse.json(
      { error: "Title and type are required" },
      { status: 400 }
    );
  }

  const resource = await prisma.resource.create({
    data: {
      title: title.trim(),
      description: description?.trim() || null,
      type,
      url: url?.trim() || null,
      uploaderId: session.user.id,
    },
    include: {
      uploader: {
        include: { university: true },
      },
    },
  });

  return NextResponse.json(resource, { status: 201 });
}
