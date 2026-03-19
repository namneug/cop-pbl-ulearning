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
import { ArrowLeft, Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  calculateMean,
  calculateSD,
  interpretLevel,
  formatNumber,
} from "@/lib/assessment-stats";
import { getDefinitionByType } from "@/lib/assessment-definitions";

interface Assessment {
  id: string;
  type: string;
  title: string;
}

interface ResponseData {
  scores: number[];
  comment: string | null;
  respondent: { id: string; name: string };
  targetId: string | null;
}

interface AssessmentResult {
  assessment: Assessment;
  responses: ResponseData[];
}

const COLORS = ["#9A5216", "#B8621B", "#C47D3E", "#D4956A", "#E0A87D"];
const LEVEL_COLORS: Record<string, string> = {
  "น้อยที่สุด": "#9A5216",
  "น้อย": "#B8621B",
  "ปานกลาง": "#C47D3E",
  "มาก": "#D4956A",
  "มากที่สุด": "#E0A87D",
};

export default function AssessmentDashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const userRole = session?.user?.role ?? "student";

  const [, setAssessments] = useState<Assessment[]>([]);
  const [allResults, setAllResults] = useState<AssessmentResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const assessmentsData = await fetch("/api/assessments").then((r) =>
        r.json()
      );
      if (!Array.isArray(assessmentsData)) {
        setLoading(false);
        return;
      }
      setAssessments(assessmentsData);

      const results = await Promise.all(
        assessmentsData.map(async (a: Assessment) => {
          try {
            const data = await fetch(
              `/api/assessments/results?assessmentId=${a.id}`
            ).then((r) => r.json());
            if (data.error) return null;
            return data as AssessmentResult;
          } catch {
            return null;
          }
        })
      );

      setAllResults(results.filter(Boolean) as AssessmentResult[]);
    } catch {
      // ignore
    }
    setLoading(false);
  };

  if (!["instructor", "expert", "admin"].includes(userRole)) {
    return (
      <p className="text-sm text-muted-foreground">ไม่มีสิทธิ์เข้าถึงหน้านี้</p>
    );
  }

  // Compute section-level means for bar chart
  const barChartData: { name: string; [key: string]: string | number }[] = [];
  const summaryRows: {
    title: string;
    mean: number;
    sd: number;
    level: string;
    respondents: number;
  }[] = [];

  for (const result of allResults) {
    const def = getDefinitionByType(result.assessment.type);
    if (!def || result.responses.length === 0) continue;

    const allScores = result.responses.flatMap((r) => r.scores);
    summaryRows.push({
      title: def.title,
      mean: calculateMean(allScores),
      sd: calculateSD(allScores),
      level: interpretLevel(calculateMean(allScores)),
      respondents: result.responses.length,
    });

    let idx = 0;
    for (const sec of def.sections) {
      const sectionScores = result.responses.flatMap((r) =>
        r.scores.slice(idx, idx + sec.itemCount)
      );
      const existing = barChartData.find((d) => d.name === sec.name);
      if (existing) {
        existing[def.title] = Number(
          calculateMean(sectionScores).toFixed(2)
        );
      } else {
        barChartData.push({
          name: sec.name,
          [def.title]: Number(calculateMean(sectionScores).toFixed(2)),
        });
      }
      idx += sec.itemCount;
    }
  }

  // Pie chart: distribution of levels across all scores
  const allScoresFlat = allResults.flatMap((r) =>
    r.responses.flatMap((resp) => resp.scores)
  );
  const levelCounts: Record<string, number> = {
    "น้อยที่สุด": 0,
    "น้อย": 0,
    "ปานกลาง": 0,
    "มาก": 0,
    "มากที่สุด": 0,
  };
  for (const score of allScoresFlat) {
    if (score >= 5) levelCounts["มากที่สุด"]++;
    else if (score >= 4) levelCounts["มาก"]++;
    else if (score >= 3) levelCounts["ปานกลาง"]++;
    else if (score >= 2) levelCounts["น้อย"]++;
    else levelCounts["น้อยที่สุด"]++;
  }
  const pieData = Object.entries(levelCounts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  // CSV Export functions
  const exportRawCSV = () => {
    const rows: string[][] = [
      ["แบบประเมิน", "ผู้ตอบ", "เป้าหมาย", "ข้อที่", "คะแนน", "ข้อเสนอแนะ"],
    ];

    for (const result of allResults) {
      const def = getDefinitionByType(result.assessment.type);
      if (!def) continue;

      for (const resp of result.responses) {
        for (let i = 0; i < resp.scores.length; i++) {
          rows.push([
            def.title,
            resp.respondent.name,
            resp.targetId || "-",
            String(i + 1),
            String(resp.scores[i]),
            i === 0 ? resp.comment || "" : "",
          ]);
        }
      }
    }

    downloadCSV(rows, "assessment_raw_data.csv");
  };

  const exportSummaryCSV = () => {
    const rows: string[][] = [
      ["แบบประเมิน", "ด้าน/ข้อ", "รายการ", "Mean", "S.D.", "ระดับ"],
    ];

    for (const result of allResults) {
      const def = getDefinitionByType(result.assessment.type);
      if (!def || result.responses.length === 0) continue;

      let idx = 0;
      for (const sec of def.sections) {
        const sectionScores = result.responses.flatMap((r) =>
          r.scores.slice(idx, idx + sec.itemCount)
        );
        rows.push([
          def.title,
          `ด้าน: ${sec.name}`,
          "",
          formatNumber(calculateMean(sectionScores)),
          formatNumber(calculateSD(sectionScores)),
          interpretLevel(calculateMean(sectionScores)),
        ]);

        const secItems = def.items.slice(idx, idx + sec.itemCount);
        for (const item of secItems) {
          const itemScores = result.responses.map(
            (r) => r.scores[item.id - 1]
          );
          rows.push([
            "",
            `ข้อ ${item.id}`,
            item.text,
            formatNumber(calculateMean(itemScores)),
            formatNumber(calculateSD(itemScores)),
            interpretLevel(calculateMean(itemScores)),
          ]);
        }
        idx += sec.itemCount;
      }

      const allScores = result.responses.flatMap((r) => r.scores);
      rows.push([
        def.title,
        "รวม",
        "",
        formatNumber(calculateMean(allScores)),
        formatNumber(calculateSD(allScores)),
        interpretLevel(calculateMean(allScores)),
      ]);
      rows.push(["", "", "", "", "", ""]);
    }

    downloadCSV(rows, "assessment_summary.csv");
  };

  const downloadCSV = (rows: string[][], filename: string) => {
    const BOM = "\uFEFF";
    const csv =
      BOM +
      rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={() => router.push("/assessments")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          กลับ
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportRawCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export ข้อมูลดิบ
          </Button>
          <Button variant="outline" size="sm" onClick={exportSummaryCSV}>
            <Download className="mr-2 h-4 w-4" />
            Export สรุปผล
          </Button>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold">Dashboard สรุปผลการประเมิน</h2>
        <p className="text-sm text-muted-foreground">
          สรุปผลสถิติจากแบบประเมินทั้งหมด
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
      ) : allResults.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">ยังไม่มีข้อมูลการประเมิน</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary Table */}
          <Card>
            <CardHeader>
              <CardTitle>ตารางสรุปรวม</CardTitle>
              <CardDescription>Mean/S.D. ของทุกแบบประเมิน</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3">แบบประเมิน</th>
                      <th className="text-center p-3 w-24">ผู้ตอบ</th>
                      <th className="text-center p-3 w-20">Mean</th>
                      <th className="text-center p-3 w-20">S.D.</th>
                      <th className="text-center p-3 w-24">ระดับ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaryRows.map((row, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-3">{row.title}</td>
                        <td className="text-center p-3">
                          {row.respondents} คน
                        </td>
                        <td className="text-center p-3">
                          {formatNumber(row.mean)}
                        </td>
                        <td className="text-center p-3">
                          {formatNumber(row.sd)}
                        </td>
                        <td className="text-center p-3">{row.level}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bar Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  เปรียบเทียบ Mean รายด้าน
                </CardTitle>
              </CardHeader>
              <CardContent>
                {barChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={barChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        angle={-20}
                        textAnchor="end"
                        height={80}
                      />
                      <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      {allResults.map((r, i) => {
                        const def = getDefinitionByType(r.assessment.type);
                        if (!def) return null;
                        return (
                          <Bar
                            key={def.type}
                            dataKey={def.title}
                            fill={COLORS[i % COLORS.length]}
                            radius={[4, 4, 0, 0]}
                          />
                        );
                      })}
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    ไม่มีข้อมูล
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Pie Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  สัดส่วนระดับคะแนน
                </CardTitle>
                <CardDescription>
                  จากคะแนนรายข้อทั้งหมด {allScoresFlat.length} รายการ
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ name, percent }: { name?: string; percent?: number }) =>
                          `${name ?? ""} ${((percent ?? 0) * 100).toFixed(0)}%`
                        }
                        labelLine
                      >
                        {pieData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={LEVEL_COLORS[entry.name] || "#94a3b8"}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    ไม่มีข้อมูล
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
