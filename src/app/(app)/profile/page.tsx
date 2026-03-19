"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  UserCircle,
  Mail,
  BookOpen,
  Building2,
  Hash,
  MessageCircle,
  MessageSquare,
  Lightbulb,
  FolderKanban,
  Upload,
  ClipboardCheck,
  Calendar,
  Trophy,
} from "lucide-react";

interface ProfileData {
  user: {
    id: string;
    name: string;
    email: string;
    studentId: string;
    role: string;
    avatar: string | null;
    university: { name: string; shortName: string } | null;
    createdAt: string;
  };
  stats: {
    posts: number;
    comments: number;
    innovations: number;
    projects: number;
    submissions: number;
    assessments: number;
  };
  recentInnovations: {
    id: string;
    title: string;
    category: string;
    votes: number;
    createdAt: string;
  }[];
}

const roleLabels: Record<string, string> = {
  student: "นักศึกษา",
  instructor: "อาจารย์",
  expert: "ผู้เชี่ยวชาญ",
  admin: "ผู้ดูแลระบบ",
};

export default function ProfilePage() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">โปรไฟล์</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-1">
            <CardContent className="flex flex-col items-center gap-4 pt-6">
              <div className="h-24 w-24 animate-pulse rounded-full bg-muted" />
              <div className="h-5 w-32 animate-pulse rounded bg-muted" />
            </CardContent>
          </Card>
          <Card className="md:col-span-2">
            <CardContent className="space-y-4 pt-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-8 w-full animate-pulse rounded bg-muted" />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">โปรไฟล์</h2>
        <p className="text-sm text-muted-foreground">ไม่สามารถโหลดข้อมูลได้</p>
      </div>
    );
  }

  const { user, stats, recentInnovations } = data;
  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  const statItems = [
    { label: "กระทู้", value: stats.posts, icon: MessageCircle, color: "text-primary" },
    { label: "ความคิดเห็น", value: stats.comments, icon: MessageSquare, color: "text-primary" },
    { label: "นวัตกรรม", value: stats.innovations, icon: Lightbulb, color: "text-primary" },
    { label: "โครงการ", value: stats.projects, icon: FolderKanban, color: "text-primary" },
    { label: "ผลงานส่ง", value: stats.submissions, icon: Upload, color: "text-primary" },
    { label: "แบบประเมิน", value: stats.assessments, icon: ClipboardCheck, color: "text-primary" },
  ];

  // Simple badge system
  const badges: { label: string; earned: boolean }[] = [
    { label: "นักสร้างชุมชน", earned: stats.posts >= 1 },
    { label: "นักแลกเปลี่ยน", earned: stats.comments >= 3 },
    { label: "นักนวัตกรรม", earned: stats.innovations >= 1 },
    { label: "นักประเมิน", earned: stats.assessments >= 1 },
    { label: "ผู้ร่วมโครงการ", earned: stats.projects >= 1 },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">โปรไฟล์</h2>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Avatar Card */}
        <Card className="md:col-span-1">
          <CardContent className="flex flex-col items-center gap-4 pt-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="bg-primary text-2xl text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <h3 className="text-lg font-semibold">{user.name}</h3>
              <Badge className="mt-1">{roleLabels[user.role]}</Badge>
            </div>
            <div className="text-center text-xs text-muted-foreground">
              <Calendar className="mr-1 inline h-3 w-3" />
              เข้าร่วมเมื่อ{" "}
              {new Date(user.createdAt).toLocaleDateString("th-TH", {
                month: "long",
              })}
            </div>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCircle className="h-5 w-5 text-primary" />
              ข้อมูลส่วนตัว
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">อีเมล</p>
                <p className="text-sm">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">รหัสนักศึกษา</p>
                <p className="text-sm">{user.studentId}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">บทบาท</p>
                <p className="text-sm">{roleLabels[user.role]}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">มหาวิทยาลัย</p>
                <p className="text-sm">
                  {user.university
                    ? `${user.university.name} (${user.university.shortName})`
                    : "-"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Participation Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">สถิติการมีส่วนร่วม</CardTitle>
          <CardDescription>ภาพรวมกิจกรรมในแพลตฟอร์ม</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {statItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex flex-col items-center gap-2 rounded-lg border p-4"
                >
                  <Icon className={`h-6 w-6 ${item.color}`} />
                  <p className="text-2xl font-bold">{item.value}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Badges */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Trophy className="h-5 w-5 text-primary" />
            เหรียญตรา (Badges)
          </CardTitle>
          <CardDescription>
            ได้รับ {badges.filter((b) => b.earned).length}/{badges.length} เหรียญ
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {badges.map((badge) => (
              <Badge
                key={badge.label}
                variant={badge.earned ? "default" : "outline"}
                className={
                  badge.earned
                    ? "bg-primary hover:bg-primary/90"
                    : "opacity-50"
                }
              >
                {badge.label}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Innovations */}
      {recentInnovations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">ผลงานนวัตกรรม</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {recentInnovations.map((inn) => (
                <div
                  key={inn.id}
                  className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium">{inn.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="secondary" className="text-xs">
                        {inn.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(inn.createdAt).toLocaleDateString("th-TH", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                  </div>
                  <Badge variant="outline">{inn.votes} โหวต</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
