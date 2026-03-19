import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assessmentDefinitions } from "@/lib/assessment-definitions";

export async function POST() {
  // Seed assessments if they don't exist
  const results = [];

  for (const def of assessmentDefinitions) {
    const existing = await prisma.assessment.findFirst({
      where: { type: def.type },
    });

    if (!existing) {
      const created = await prisma.assessment.create({
        data: {
          type: def.type,
          title: def.title,
          items: JSON.stringify(def.items),
        },
      });
      results.push({ type: def.type, action: "created", id: created.id });
    } else {
      results.push({ type: def.type, action: "exists", id: existing.id });
    }
  }

  return NextResponse.json(results);
}
