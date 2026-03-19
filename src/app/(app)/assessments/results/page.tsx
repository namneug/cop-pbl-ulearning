"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import {
  calculateMean,
  calculateSD,
  interpretLevel,
  formatNumber,
} from "@/lib/assessment-stats";
import {
  assessmentDefinitions,
  getDefinitionByType,
} from "@/lib/assessment-definitions";

interface Assessment {
  id: string;
  type: string;
  title: string;
}

interface ResponseData {
  id: string;
  respondent: { id: string; name: string };
  targetId: string | null;
  scores: number[];
  comment: string | null;
  createdAt: string;
}

interface ResultsData {
  assessment: {
    id: string;
    type: string;
    title: string;
    items: { id: number; text: string; section: string }[];
  };
  responses: ResponseData[];
  targets: { id: string; name: string }[];
}

export default function AssessmentResultsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const userRole = session?.user?.role ?? "student";

  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [results, setResults] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/assessments")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setAssessments(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setResults(null);
      return;
    }
    setLoading(true);
    fetch(`/api/assessments/results?assessmentId=${selectedId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setResults(null);
        } else {
          setResults(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedId]);

  if (!["instructor", "expert", "admin"].includes(userRole)) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          ไม่มีสิทธิ์เข้าถึงหน้านี้
        </p>
      </div>
    );
  }

  const renderTable = () => {
    if (!results || results.responses.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">ยังไม่มีข้อมูลการประเมิน</p>
      );
    }

    const def = getDefinitionByType(results.assessment.type);
    if (!def) return null;

    if (results.assessment.type === "innovation_scoring") {
      return renderInnovationScoringTable(results, def);
    }

    return renderStandardTable(results, def);
  };

  const renderStandardTable = (
    data: ResultsData,
    def: (typeof assessmentDefinitions)[0]
  ) => {
    const { responses } = data;
    const itemCount = def.items.length;

    // Per-item stats
    const itemStats = def.items.map((item) => {
      const itemScores = responses.map((r) => r.scores[item.id - 1]);
      return {
        ...item,
        mean: calculateMean(itemScores),
        sd: calculateSD(itemScores),
        level: interpretLevel(calculateMean(itemScores)),
      };
    });

    // Per-section stats
    const sections: {
      name: string;
      mean: number;
      sd: number;
      level: string;
      items: typeof itemStats;
    }[] = [];
    let idx = 0;
    for (const sec of def.sections) {
      const secItems = itemStats.slice(idx, idx + sec.itemCount);
      const allScores = responses.flatMap((r) =>
        r.scores.slice(idx, idx + sec.itemCount)
      );
      sections.push({
        name: sec.name,
        mean: calculateMean(allScores),
        sd: calculateSD(allScores),
        level: interpretLevel(calculateMean(allScores)),
        items: secItems,
      });
      idx += sec.itemCount;
    }

    // Overall stats
    const allScores = responses.flatMap((r) => r.scores);
    const overallMean = calculateMean(allScores);
    const overallSD = calculateSD(allScores);
    const overallLevel = interpretLevel(overallMean);

    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          ผู้ตอบ: {responses.length} คน | จำนวนข้อ: {itemCount} ข้อ
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="text-left p-3">ข้อ</th>
                <th className="text-left p-3">รายการประเมิน</th>
                <th className="text-center p-3 w-20">Mean</th>
                <th className="text-center p-3 w-20">S.D.</th>
                <th className="text-center p-3 w-24">ระดับ</th>
              </tr>
            </thead>
            <tbody>
              {sections.map((section, sIdx) => (
                <>
                  <tr
                    key={`sec-${sIdx}`}
                    className="border-b bg-muted/50"
                  >
                    <td colSpan={2} className="p-3 font-semibold">
                      ด้านที่ {sIdx + 1}: {section.name}
                    </td>
                    <td className="text-center p-3 font-semibold">
                      {formatNumber(section.mean)}
                    </td>
                    <td className="text-center p-3 font-semibold">
                      {formatNumber(section.sd)}
                    </td>
                    <td className="text-center p-3 font-semibold">
                      {section.level}
                    </td>
                  </tr>
                  {section.items.map((item) => (
                    <tr key={`item-${item.id}`} className="border-b">
                      <td className="p-3 text-center">{item.id}</td>
                      <td className="p-3">{item.text}</td>
                      <td className="text-center p-3">
                        {formatNumber(item.mean)}
                      </td>
                      <td className="text-center p-3">
                        {formatNumber(item.sd)}
                      </td>
                      <td className="text-center p-3">{item.level}</td>
                    </tr>
                  ))}
                </>
              ))}
              <tr className="border-t-2 border-primary/30 bg-primary/10 font-bold">
                <td colSpan={2} className="p-3">
                  รวม
                </td>
                <td className="text-center p-3">{formatNumber(overallMean)}</td>
                <td className="text-center p-3">{formatNumber(overallSD)}</td>
                <td className="text-center p-3">{overallLevel}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Comments */}
        {responses.some((r) => r.comment) && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">ข้อเสนอแนะ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {responses
                .filter((r) => r.comment)
                .map((r) => (
                  <div
                    key={r.id}
                    className="rounded-lg border p-3 text-sm space-y-1"
                  >
                    <span className="font-medium">{r.respondent.name}:</span>
                    <p className="text-muted-foreground">{r.comment}</p>
                  </div>
                ))}
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  const renderInnovationScoringTable = (
    data: ResultsData,
    def: (typeof assessmentDefinitions)[0]
  ) => {
    const { responses, targets } = data;

    if (responses.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">ยังไม่มีข้อมูลการประเมิน</p>
      );
    }

    // Group responses by targetId
    const targetGroups = new Map<string, ResponseData[]>();
    for (const r of responses) {
      const key = r.targetId || "no_target";
      if (!targetGroups.has(key)) targetGroups.set(key, []);
      targetGroups.get(key)!.push(r);
    }

    const getTargetName = (id: string) =>
      targets.find((t) => t.id === id)?.name || id;

    return (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground">
          ผู้ประเมิน: {new Set(responses.map((r) => r.respondent.id)).size} คน
          | นักศึกษาที่ถูกประเมิน: {targetGroups.size} คน
        </p>

        {Array.from(targetGroups.entries()).map(([targetId, resps]) => {
          const targetName =
            targetId === "no_target" ? "ไม่ระบุ" : getTargetName(targetId);

          return (
            <div key={targetId} className="space-y-2">
              <h4 className="font-semibold text-sm">
                นักศึกษา: {targetName} (ผู้ประเมิน {resps.length} คน)
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3">ข้อ</th>
                      <th className="text-left p-3">รายการประเมิน</th>
                      <th className="text-center p-3 w-20">Mean</th>
                      <th className="text-center p-3 w-20">S.D.</th>
                      <th className="text-center p-3 w-24">ระดับ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {def.items.map((item) => {
                      const itemScores = resps.map(
                        (r) => r.scores[item.id - 1]
                      );
                      const mean = calculateMean(itemScores);
                      const sd = calculateSD(itemScores);
                      return (
                        <tr key={item.id} className="border-b">
                          <td className="p-3 text-center">{item.id}</td>
                          <td className="p-3">{item.text}</td>
                          <td className="text-center p-3">
                            {formatNumber(mean)}
                          </td>
                          <td className="text-center p-3">
                            {formatNumber(sd)}
                          </td>
                          <td className="text-center p-3">
                            {interpretLevel(mean)}
                          </td>
                        </tr>
                      );
                    })}
                    {(() => {
                      const allScores = resps.flatMap((r) => r.scores);
                      const mean = calculateMean(allScores);
                      const sd = calculateSD(allScores);
                      return (
                        <tr className="border-t-2 border-primary/30 bg-primary/10 font-bold">
                          <td colSpan={2} className="p-3">
                            รวม
                          </td>
                          <td className="text-center p-3">
                            {formatNumber(mean)}
                          </td>
                          <td className="text-center p-3">
                            {formatNumber(sd)}
                          </td>
                          <td className="text-center p-3">
                            {interpretLevel(mean)}
                          </td>
                        </tr>
                      );
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}

        {/* Overall across all targets */}
        {targetGroups.size > 1 && (
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">รวมทุกคน</h4>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3">ข้อ</th>
                    <th className="text-left p-3">รายการประเมิน</th>
                    <th className="text-center p-3 w-20">Mean</th>
                    <th className="text-center p-3 w-20">S.D.</th>
                    <th className="text-center p-3 w-24">ระดับ</th>
                  </tr>
                </thead>
                <tbody>
                  {def.items.map((item) => {
                    const itemScores = responses.map(
                      (r) => r.scores[item.id - 1]
                    );
                    const mean = calculateMean(itemScores);
                    const sd = calculateSD(itemScores);
                    return (
                      <tr key={item.id} className="border-b">
                        <td className="p-3 text-center">{item.id}</td>
                        <td className="p-3">{item.text}</td>
                        <td className="text-center p-3">
                          {formatNumber(mean)}
                        </td>
                        <td className="text-center p-3">
                          {formatNumber(sd)}
                        </td>
                        <td className="text-center p-3">
                          {interpretLevel(mean)}
                        </td>
                      </tr>
                    );
                  })}
                  {(() => {
                    const allScores = responses.flatMap((r) => r.scores);
                    const mean = calculateMean(allScores);
                    const sd = calculateSD(allScores);
                    return (
                      <tr className="border-t-2 border-primary/30 bg-primary/10 font-bold">
                        <td colSpan={2} className="p-3">
                          รวมทั้งหมด
                        </td>
                        <td className="text-center p-3">
                          {formatNumber(mean)}
                        </td>
                        <td className="text-center p-3">
                          {formatNumber(sd)}
                        </td>
                        <td className="text-center p-3">
                          {interpretLevel(mean)}
                        </td>
                      </tr>
                    );
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Comments */}
        {responses.some((r) => r.comment) && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">ข้อเสนอแนะ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {responses
                .filter((r) => r.comment)
                .map((r) => (
                  <div
                    key={r.id}
                    className="rounded-lg border p-3 text-sm space-y-1"
                  >
                    <span className="font-medium">{r.respondent.name}:</span>
                    <p className="text-muted-foreground">{r.comment}</p>
                  </div>
                ))}
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.push("/assessments")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        กลับ
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>ผลการประเมิน</CardTitle>
          <CardDescription>เลือกแบบประเมินเพื่อดูผลสถิติ</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger className="w-full max-w-md">
              <SelectValue placeholder="เลือกแบบประเมิน..." />
            </SelectTrigger>
            <SelectContent>
              {assessments.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {loading ? (
        <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
      ) : (
        selectedId && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {results?.assessment.title}
              </CardTitle>
            </CardHeader>
            <CardContent>{renderTable()}</CardContent>
          </Card>
        )
      )}
    </div>
  );
}
