"use client";

import { useEffect, useState, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  getDefinitionByType,
  type AssessmentDefinition,
} from "@/lib/assessment-definitions";

interface Student {
  id: string;
  name: string;
  studentId: string;
  university: { shortName: string };
}

function AssessmentFormContent() {
  useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const assessmentId = searchParams.get("id") || "";
  const assessmentType = searchParams.get("type") || "";

  const [definition, setDefinition] = useState<AssessmentDefinition | null>(
    null
  );
  const [scores, setScores] = useState<number[]>([]);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [targetId, setTargetId] = useState("");
  const [existingResponse, setExistingResponse] = useState(false);

  useEffect(() => {
    const def = getDefinitionByType(assessmentType);
    if (def) {
      setDefinition(def);
      setScores(new Array(def.items.length).fill(0));
    }
  }, [assessmentType]);

  // Load students for innovation_scoring
  useEffect(() => {
    if (assessmentType === "innovation_scoring") {
      fetch("/api/assessments/students")
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setStudents(data);
        })
        .catch(() => {});
    }
  }, [assessmentType]);

  // Check for existing response
  useEffect(() => {
    if (!assessmentId) return;
    fetch(`/api/assessments/responses?assessmentId=${assessmentId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.myResponse) {
          setExistingResponse(true);
          const parsed = JSON.parse(data.myResponse.scores);
          setScores(parsed);
          setComment(data.myResponse.comment || "");
        }
      })
      .catch(() => {});
  }, [assessmentId]);

  const handleScoreChange = (index: number, value: number) => {
    setScores((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!definition) return;

    // Validate all scores filled
    if (scores.some((s) => s === 0)) {
      toast({
        title: "กรุณาตอบให้ครบทุกข้อ",
        variant: "destructive",
      });
      return;
    }

    if (definition.requiresTarget && !targetId) {
      toast({
        title: "กรุณาเลือกนักศึกษาที่จะประเมิน",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/assessments/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentId,
          scores,
          comment: comment.trim() || null,
          targetId: targetId || null,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
        toast({ title: "บันทึกแบบประเมินสำเร็จ" });
      } else {
        const err = await res.json();
        toast({
          title: err.error || "เกิดข้อผิดพลาด",
          variant: "destructive",
        });
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setSubmitting(false);
  };

  if (!definition) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          กลับ
        </Button>
        <p className="text-sm text-muted-foreground">ไม่พบแบบประเมิน</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <CheckCircle2 className="h-16 w-16 text-primary" />
            <h3 className="text-lg font-semibold">บันทึกสำเร็จ</h3>
            <p className="text-sm text-muted-foreground">
              ขอบคุณที่ทำแบบประเมิน
            </p>
            <div className="flex gap-2">
              {definition.requiresTarget && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSubmitted(false);
                    setScores(new Array(definition.items.length).fill(0));
                    setComment("");
                    setTargetId("");
                    setExistingResponse(false);
                  }}
                >
                  ประเมินคนถัดไป
                </Button>
              )}
              <Button onClick={() => router.push("/assessments")}>
                กลับหน้าประเมิน
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Group items by section
  const sections: { name: string; items: typeof definition.items }[] = [];
  let itemIdx = 0;
  for (const sec of definition.sections) {
    sections.push({
      name: sec.name,
      items: definition.items.slice(itemIdx, itemIdx + sec.itemCount),
    });
    itemIdx += sec.itemCount;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Button variant="ghost" onClick={() => router.push("/assessments")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        กลับ
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{definition.title}</CardTitle>
          <CardDescription>
            {existingResponse
              ? "คุณเคยตอบแบบประเมินนี้แล้ว สามารถแก้ไขได้"
              : "กรุณาตอบแบบประเมินทุกข้อ"}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Target selection for innovation_scoring */}
      {definition.requiresTarget && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              เลือกนักศึกษาที่จะประเมิน
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Select value={targetId} onValueChange={setTargetId}>
              <SelectTrigger>
                <SelectValue placeholder="เลือกนักศึกษา..." />
              </SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} ({s.studentId}) - {s.university.shortName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {/* Likert scale legend */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            {definition.likertLabels.map((label, i) => (
              <span key={i} className="flex items-center gap-1">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border text-xs font-medium">
                  {i + 1}
                </span>
                {label}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Questions by section */}
      {sections.map((section, sIdx) => (
        <Card key={sIdx}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              ด้านที่ {sIdx + 1}: {section.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {section.items.map((item) => {
              const globalIdx = item.id - 1;
              return (
                <div key={item.id} className="space-y-2">
                  <p className="text-sm">
                    <span className="font-medium">{item.id}.</span> {item.text}
                  </p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => handleScoreChange(globalIdx, value)}
                        className={`h-10 w-10 rounded-full border-2 text-sm font-medium transition-all ${
                          scores[globalIdx] === value
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/20 hover:border-primary/40"
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                    <span className="ml-2 text-xs text-muted-foreground">
                      {scores[globalIdx] > 0
                        ? definition.likertLabels[scores[globalIdx] - 1]
                        : ""}
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}

      {/* Comment */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">ข้อเสนอแนะเพิ่มเติม</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="ข้อเสนอแนะ (ไม่บังคับ)..."
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex justify-end gap-2 pb-8">
        <Button variant="outline" onClick={() => router.push("/assessments")}>
          ยกเลิก
        </Button>
        <Button
          className="bg-primary hover:bg-primary/90"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting
            ? "กำลังบันทึก..."
            : existingResponse
              ? "บันทึกการแก้ไข"
              : "บันทึกแบบประเมิน"}
        </Button>
      </div>
    </div>
  );
}

export default function AssessmentFormPage() {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
      }
    >
      <AssessmentFormContent />
    </Suspense>
  );
}
