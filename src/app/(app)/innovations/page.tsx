"use client";

import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StickyNote, Briefcase, Trophy } from "lucide-react";

const sections = [
  {
    title: "Innovation Lab",
    description: "ระดมไอเดีย & เขียนข้อเสนอนวัตกรรม",
    href: "/innovations/lab",
    icon: StickyNote,
    color: "text-primary",
    bg: "bg-muted",
  },
  {
    title: "Portfolio",
    description: "ผลงานนวัตกรรมของฉัน",
    href: "/innovations/portfolio",
    icon: Briefcase,
    color: "text-primary",
    bg: "bg-muted",
  },
  {
    title: "Showcase Gallery",
    description: "จัดแสดงผลงาน & โหวต",
    href: "/innovations/showcase",
    icon: Trophy,
    color: "text-primary",
    bg: "bg-muted",
  },
];

export default function InnovationsPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">นวัตกรรม</h2>
        <p className="text-sm text-muted-foreground">
          Innovation Lab · Portfolio · Showcase
        </p>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <Card
              key={section.href}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(section.href)}
            >
              <CardHeader>
                <div className={`rounded-lg p-3 w-fit ${section.bg}`}>
                  <Icon className={`h-8 w-8 ${section.color}`} />
                </div>
                <CardTitle className="text-lg mt-2">{section.title}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <span className="text-sm text-primary hover:underline">
                  เข้าใช้งาน →
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
