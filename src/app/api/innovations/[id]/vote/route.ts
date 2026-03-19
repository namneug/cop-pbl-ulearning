import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Check if already voted
  const existing = await prisma.innovationVote.findUnique({
    where: {
      userId_innovationId: {
        userId: session.user.id,
        innovationId: id,
      },
    },
  });

  if (existing) {
    // Unvote
    await prisma.$transaction([
      prisma.innovationVote.delete({ where: { id: existing.id } }),
      prisma.innovation.update({
        where: { id },
        data: { votes: { decrement: 1 } },
      }),
    ]);
    return NextResponse.json({ voted: false });
  }

  // Vote
  await prisma.$transaction([
    prisma.innovationVote.create({
      data: {
        userId: session.user.id,
        innovationId: id,
      },
    }),
    prisma.innovation.update({
      where: { id },
      data: { votes: { increment: 1 } },
    }),
  ]);

  return NextResponse.json({ voted: true });
}
