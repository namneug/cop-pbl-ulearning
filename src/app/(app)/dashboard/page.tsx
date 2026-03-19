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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users,
  FolderKanban,
  Lightbulb,
  BarChart3,
  MessageSquarePlus,
  FolderPlus,
  Upload,
  ClipboardCheck,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  MessageCircle,
  FileText,
  Sparkles,
  GraduationCap,
} from "lucide-react";

interface DashboardData {
  stats: {
    memberCount: number;
    projectCount: number;
    innovationCount: number;
    avgScore: number;
  };
  recentPosts: {
    id: string;
    title: string;
    author: string;
    commentCount: number;
    createdAt: string;
  }[];
  activities: {
    type: string;
    text: string;
    createdAt: string;
  }[];
  learningSteps: {
    step: number;
    name: string;
    nameEn: string;
    description: string;
    status: string;
    link: string;
  }[];
  instructorData: {
    studentsByUniversity: { university: string; count: number }[];
    totalStudents: number;
    totalAssessmentResponses: number;
  } | null;
}

const roleLabels: Record<string, string> = {
  student: "นักศึกษา",
  instructor: "อาจารย์",
  expert: "ผู้เชี่ยวชาญ",
  admin: "ผู้ดูแลระบบ",
};

const statusLabels: Record<string, { label: string; color: string }> = {
  completed: { label: "เสร็จสิ้น", color: "bg-primary" },
  in_progress: { label: "กำลังดำเนินการ", color: "bg-primary/50" },
  not_started: { label: "ยังไม่เริ่ม", color: "bg-muted-foreground/30" },
};

const activityIcons: Record<string, React.ElementType> = {
  post: MessageCircle,
  comment: MessageCircle,
  submission: FileText,
  innovation: Sparkles,
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const userName = session?.user?.name ?? "ผู้ใช้งาน";
  const userRole = session?.user?.role ?? "student";

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const today = new Date().toLocaleDateString("th-TH", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const stats = data
    ? [
        {
          title: "สมาชิกชุมชน",
          value: data.stats.memberCount,
          unit: "คน",
          icon: Users,
          color: "text-primary",
          bg: "bg-muted",
        },
        {
          title: "โครงการทั้งหมด",
          value: data.stats.projectCount,
          unit: "โครงการ",
          icon: FolderKanban,
          color: "text-primary",
          bg: "bg-muted",
        },
        {
          title: "นวัตกรรม",
          value: data.stats.innovationCount,
          unit: "ชิ้นงาน",
          icon: Lightbulb,
          color: "text-primary",
          bg: "bg-muted",
        },
        {
          title: "คะแนนประเมินเฉลี่ย",
          value: data.stats.avgScore > 0 ? data.stats.avgScore.toFixed(2) : "-",
          unit: data.stats.avgScore > 0 ? "/ 5.00" : "",
          icon: BarChart3,
          color: "text-primary",
          bg: "bg-muted",
        },
      ]
    : [];

  const quickActions = [
    {
      label: "สร้างกระทู้",
      icon: MessageSquarePlus,
      href: "/community/forum",
      color: "text-primary",
    },
    {
      label: "สร้างโครงการ",
      icon: FolderPlus,
      href: "/projects",
      color: "text-primary",
    },
    {
      label: "ส่งผลงาน",
      icon: Upload,
      href: "/innovations",
      color: "text-primary",
    },
    {
      label: "กรอกแบบประเมิน",
      icon: ClipboardCheck,
      href: "/assessments",
      color: "text-primary",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="rounded-lg border bg-card p-6">
        <h2 className="text-2xl font-bold">สวัสดี, {userName}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          ยินดีต้อนรับสู่ CoP-PBL u-Learning Platform
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Badge variant="secondary">
            {roleLabels[userRole] || userRole}
          </Badge>
          <span className="text-sm text-muted-foreground">{today}</span>
        </div>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="flex items-center gap-4 p-6">
                <div className="h-12 w-12 animate-pulse rounded-lg bg-muted" />
                <div className="space-y-2">
                  <div className="h-3 w-16 animate-pulse rounded bg-muted" />
                  <div className="h-6 w-10 animate-pulse rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className={`rounded-lg p-3 ${stat.bg}`}>
                    <Icon className={`h-6 w-6 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.unit}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Learning Steps Progress */}
      {data && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              6 ขั้นตอนการเรียนรู้
            </CardTitle>
            <CardDescription>
              ติดตามความก้าวหน้าการเรียนรู้ของคุณ
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              {/* Progress line */}
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-muted hidden sm:block" />

              <div className="space-y-4 sm:space-y-6">
                {data.learningSteps.map((step) => {
                  const status = statusLabels[step.status] || statusLabels.not_started;
                  const isCompleted = step.status === "completed";
                  const isInProgress = step.status === "in_progress";

                  return (
                    <div
                      key={step.step}
                      className="flex items-start gap-4 cursor-pointer group"
                      onClick={() => router.push(step.link)}
                    >
                      {/* Step indicator */}
                      <div className="relative z-10 shrink-0">
                        {isCompleted ? (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <CheckCircle2 className="h-5 w-5" />
                          </div>
                        ) : isInProgress ? (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary bg-muted text-primary">
                            <Clock className="h-5 w-5" />
                          </div>
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-muted-foreground/20 bg-background text-muted-foreground">
                            <Circle className="h-5 w-5" />
                          </div>
                        )}
                      </div>

                      {/* Step content */}
                      <div className="flex-1 min-w-0 rounded-lg border p-3 sm:p-4 group-hover:bg-muted/50 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2">
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold">
                              ขั้นที่ {step.step}: {step.name}
                            </h4>
                            <p className="text-xs text-muted-foreground">
                              {step.nameEn}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className={`shrink-0 w-fit text-xs ${
                              isCompleted
                                ? "border-primary text-primary"
                                : isInProgress
                                  ? "border-primary/50 text-primary"
                                  : ""
                            }`}
                          >
                            <span
                              className={`mr-1.5 inline-block h-2 w-2 rounded-full ${status.color}`}
                            />
                            {status.label}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">เมนูลัด</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={action.label}
                    variant="outline"
                    className="h-auto flex-col gap-2 py-4"
                    onClick={() => router.push(action.href)}
                  >
                    <Icon className={`h-6 w-6 ${action.color}`} />
                    <span className="text-xs">{action.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">กิจกรรมล่าสุด</CardTitle>
            <CardDescription>5 กิจกรรมล่าสุดในระบบ</CardDescription>
          </CardHeader>
          <CardContent>
            {!data || data.activities.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                ยังไม่มีกิจกรรม
              </p>
            ) : (
              <div className="space-y-3">
                {data.activities.map((activity, i) => {
                  const Icon =
                    activityIcons[activity.type] || MessageCircle;
                  return (
                    <div key={i} className="flex items-start gap-3">
                      <div className="shrink-0 rounded-full bg-muted p-1.5">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-tight">{activity.text}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {new Date(activity.createdAt).toLocaleDateString(
                            "th-TH",
                            {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Posts */}
      {data && data.recentPosts.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">กระทู้ล่าสุด</CardTitle>
              <CardDescription>3 กระทู้ใหม่ล่าสุดจากชุมชน</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/community/forum")}
            >
              ดูทั้งหมด
              <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {data.recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0 cursor-pointer hover:bg-muted/50 -mx-2 px-2 rounded transition-colors"
                  onClick={() => router.push(`/community/forum/${post.id}`)}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{post.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {post.author} &middot;{" "}
                      {new Date(post.createdAt).toLocaleDateString("th-TH", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                  <Badge variant="secondary" className="ml-2 shrink-0">
                    <MessageCircle className="mr-1 h-3 w-3" />
                    {post.commentCount}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructor/Admin Extra Section */}
      {data?.instructorData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              สถิติสำหรับผู้สอน
            </CardTitle>
            <CardDescription>
              ภาพรวมข้อมูลนักศึกษาและการประเมิน
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border p-4 text-center">
                <p className="text-2xl font-bold text-primary">
                  {data.instructorData.totalStudents}
                </p>
                <p className="text-xs text-muted-foreground">
                  นักศึกษาทั้งหมด
                </p>
              </div>
              <div className="rounded-lg border p-4 text-center">
                <p className="text-2xl font-bold text-primary">
                  {data.instructorData.totalAssessmentResponses}
                </p>
                <p className="text-xs text-muted-foreground">
                  การตอบแบบประเมิน
                </p>
              </div>
              <div className="rounded-lg border p-4 text-center">
                <p className="text-2xl font-bold text-primary">
                  {data.instructorData.studentsByUniversity.length}
                </p>
                <p className="text-xs text-muted-foreground">มหาวิทยาลัย</p>
              </div>
            </div>

            {data.instructorData.studentsByUniversity.length > 0 && (
              <div className="mt-4">
                <h4 className="mb-2 text-sm font-medium">
                  นักศึกษาตามมหาวิทยาลัย
                </h4>
                <div className="space-y-2">
                  {data.instructorData.studentsByUniversity.map((item) => (
                    <div
                      key={item.university}
                      className="flex items-center justify-between text-sm"
                    >
                      <span>{item.university}</span>
                      <Badge variant="secondary">{item.count} คน</Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
