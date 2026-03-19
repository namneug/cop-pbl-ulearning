"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ClipboardCheck,
  FileText,
  BarChart3,
  Users,
  GraduationCap,
  Shield,
} from "lucide-react";
import { assessmentDefinitions } from "@/lib/assessment-definitions";

interface Assessment {
  id: string;
  type: string;
  title: string;
  _count: { responses: number };
}

const typeIcons: Record<string, React.ElementType> = {
  expert_model: Shield,
  innovation_scoring: Users,
  student_opinion: GraduationCap,
};

const typeDescriptions: Record<string, string> = {
  expert_model: "สำหรับผู้เชี่ยวชาญ 5 ท่าน ประเมินความเหมาะสมของรูปแบบ",
  innovation_scoring: "สำหรับอาจารย์และผู้เชี่ยวชาญ ประเมินผลงานนักศึกษา",
  student_opinion: "สำหรับนักศึกษา ประเมินความคิดเห็นต่อรูปแบบ",
};

export default function AssessmentsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const userRole = session?.user?.role ?? "student";

  useEffect(() => {
    fetch("/api/assessments")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAssessments(data);
          if (data.length === 0) {
            seedAssessments();
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const seedAssessments = async () => {
    setSeeding(true);
    await fetch("/api/assessments/seed", { method: "POST" });
    const data = await fetch("/api/assessments").then((r) => r.json());
    if (Array.isArray(data)) setAssessments(data);
    setSeeding(false);
  };

  const availableAssessments = assessments.filter((a) => {
    const def = assessmentDefinitions.find((d) => d.type === a.type);
    return def?.allowedRoles.includes(userRole);
  });

  const canViewResults = ["instructor", "expert", "admin"].includes(userRole);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">ประเมินผล</h2>
          <p className="text-sm text-muted-foreground">
            แบบประเมินสำหรับงานวิจัย
          </p>
        </div>
        {canViewResults && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => router.push("/assessments/results")}
            >
              <FileText className="mr-2 h-4 w-4" />
              ผลการประเมิน
            </Button>
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={() => router.push("/assessments/dashboard")}
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </div>
        )}
      </div>

      {loading || seeding ? (
        <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
      ) : availableAssessments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="rounded-full bg-muted p-6">
              <ClipboardCheck className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">
              ไม่มีแบบประเมินสำหรับบทบาทของคุณ
            </h3>
            <p className="max-w-sm text-center text-sm text-muted-foreground">
              แบบประเมินจะแสดงตามบทบาทของผู้ใช้งาน
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {availableAssessments.map((assessment) => {
            const Icon = typeIcons[assessment.type] || ClipboardCheck;
            return (
              <Card
                key={assessment.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() =>
                  router.push(
                    `/assessments/form?id=${assessment.id}&type=${assessment.type}`
                  )
                }
              >
                <CardHeader>
                  <div className="rounded-lg p-3 w-fit bg-muted">
                    <Icon className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-lg mt-2">
                    {assessment.title}
                  </CardTitle>
                  <CardDescription>
                    {typeDescriptions[assessment.type]}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <Badge variant="secondary">
                      ตอบแล้ว {assessment._count.responses} คน
                    </Badge>
                    <span className="text-sm text-primary hover:underline">
                      ทำแบบประเมิน →
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {canViewResults && assessments.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">แบบประเมินทั้งหมด</h3>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
            {assessments.map((a) => {
              const Icon = typeIcons[a.type] || ClipboardCheck;
              return (
                <Card key={a.id}>
                  <CardContent className="flex items-center gap-4 p-4">
                    <Icon className="h-5 w-5 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{a.title}</p>
                      <p className="text-xs text-muted-foreground">
                        ตอบแล้ว {a._count.responses} คน
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
