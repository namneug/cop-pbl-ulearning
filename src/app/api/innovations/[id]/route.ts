import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const innovation = await prisma.innovation.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          university: { select: { shortName: true } },
        },
      },
      project: {
        select: {
          id: true,
          name: true,
          submissions: {
            orderBy: { version: "desc" },
            select: {
              id: true,
              title: true,
              version: true,
              fileUrl: true,
              createdAt: true,
            },
          },
        },
      },
      showcaseComments: {
        orderBy: { createdAt: "desc" },
        include: {
          author: { select: { id: true, name: true } },
        },
      },
      innovationVotes: {
        select: { userId: true },
      },
      _count: { select: { showcaseComments: true, innovationVotes: true } },
    },
  });

  if (!innovation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(innovation);
}
