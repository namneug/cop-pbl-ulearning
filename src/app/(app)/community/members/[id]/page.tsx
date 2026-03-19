"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, MessageSquare, FileText } from "lucide-react";

interface MemberProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  universityName: string;
  universityShortName: string;
  createdAt: string;
  postCount: number;
  commentCount: number;
  recentPosts: {
    id: string;
    title: string;
    category: string;
    createdAt: string;
    _count: { comments: number };
  }[];
}

const roleLabels: Record<string, string> = {
  student: "นักศึกษา",
  instructor: "อาจารย์",
  expert: "ผู้เชี่ยวชาญ",
  admin: "ผู้ดูแลระบบ",
};

const roleColors: Record<string, string> = {
  student: "bg-secondary text-secondary-foreground",
  instructor: "bg-primary/10 text-primary",
  expert: "bg-secondary text-secondary-foreground",
  admin: "bg-secondary text-secondary-foreground",
};

export default function MemberProfilePage() {
  const params = useParams();
  const router = useRouter();
  const [member, setMember] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/members/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setMember(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">กำลังโหลด...</p>
      </div>
    );
  }

  if (!member) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <p className="text-muted-foreground">ไม่พบข้อมูลสมาชิก</p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> ย้อนกลับ
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" /> ย้อนกลับ
      </Button>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardContent className="flex flex-col items-center gap-4 pt-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {member.name.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <h3 className="text-lg font-semibold">{member.name}</h3>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
            <Badge className={roleColors[member.role]}>
              {roleLabels[member.role] || member.role}
            </Badge>
            <Separator />
            <div className="w-full space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">มหาวิทยาลัย</span>
                <span className="font-medium">{member.universityShortName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">เข้าร่วมเมื่อ</span>
                <span className="font-medium">
                  {new Date(member.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="rounded-lg bg-muted p-2">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{member.postCount}</p>
                  <p className="text-xs text-muted-foreground">กระทู้</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="rounded-lg bg-muted p-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{member.commentCount}</p>
                  <p className="text-xs text-muted-foreground">ความคิดเห็น</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">กระทู้ล่าสุด</CardTitle>
            </CardHeader>
            <CardContent>
              {member.recentPosts.length === 0 ? (
                <p className="text-sm text-muted-foreground">ยังไม่มีกระทู้</p>
              ) : (
                <div className="space-y-3">
                  {member.recentPosts.map((post) => (
                    <div
                      key={post.id}
                      className="flex items-center justify-between rounded-lg border p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => router.push(`/community/forum/${post.id}`)}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium truncate text-sm">{post.title}</p>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {new Date(post.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                          <MessageSquare className="h-3 w-3 ml-2" />
                          {post._count.comments}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
