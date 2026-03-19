"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Users,
  MessageSquare,
  BookOpen,
  ArrowRight,
  ThumbsUp,
  Calendar,
} from "lucide-react";

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  likes: number;
  createdAt: string;
  author: {
    name: string;
    university: { shortName: string };
  };
  _count: { comments: number };
}

interface Member {
  id: string;
  name: string;
  role: string;
  universityShortName: string;
  postCount: number;
}

interface Resource {
  id: string;
  title: string;
  type: string;
}

const categoryLabels: Record<string, string> = {
  general: "ทั่วไป",
  knowledge: "แบ่งปันความรู้",
  question: "ถามตอบ",
  resource: "ทรัพยากร",
};

const categoryColors: Record<string, string> = {
  general: "bg-secondary text-secondary-foreground",
  knowledge: "bg-secondary text-secondary-foreground",
  question: "bg-secondary text-secondary-foreground",
  resource: "bg-secondary text-secondary-foreground",
};

const roleColors: Record<string, string> = {
  student: "bg-secondary text-secondary-foreground",
  instructor: "bg-primary/10 text-primary",
  expert: "bg-primary/10 text-primary",
  admin: "bg-destructive/10 text-destructive",
};

const roleLabels: Record<string, string> = {
  student: "นักศึกษา",
  instructor: "อาจารย์",
  expert: "ผู้เชี่ยวชาญ",
  admin: "ผู้ดูแลระบบ",
};

export default function CommunityPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/posts").then((r) => r.json()),
      fetch("/api/members").then((r) => r.json()),
      fetch("/api/resources").then((r) => r.json()),
    ])
      .then(([postsData, membersData, resourcesData]) => {
        setPosts(postsData);
        setMembers(membersData);
        setResources(resourcesData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const recentPosts = posts.slice(0, 5);
  const activeMembers = [...members]
    .sort((a, b) => b.postCount - a.postCount)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">ชุมชนนักสร้างนวัตกรรม</h2>
        <p className="text-sm text-muted-foreground">
          แลกเปลี่ยนเรียนรู้ร่วมกันในชุมชน CoP-PBL
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => router.push("/community/members")}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-muted p-3">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{members.length}</p>
              <p className="text-sm text-muted-foreground">สมาชิก</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => router.push("/community/forum")}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-muted p-3">
              <MessageSquare className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{posts.length}</p>
              <p className="text-sm text-muted-foreground">กระทู้</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className="cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => router.push("/community/knowledge")}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-muted p-3">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{resources.length}</p>
              <p className="text-sm text-muted-foreground">ความรู้ที่แชร์</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Posts */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">กระทู้ล่าสุด</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/community/forum")}
            >
              ดูทั้งหมด <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          {loading ? (
            <Card>
              <CardContent className="flex items-center justify-center py-8">
                <p className="text-muted-foreground">กำลังโหลด...</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {recentPosts.map((post) => (
                <Card
                  key={post.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => router.push(`/community/forum/${post.id}`)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{post.title}</p>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                          {post.content}
                        </p>
                      </div>
                      <Badge className={`text-[10px] flex-shrink-0 ${categoryColors[post.category]}`}>
                        {categoryLabels[post.category]}
                      </Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {post.author?.name}
                      </span>
                      <span>{post.author?.university?.shortName}</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="h-3 w-3" /> {post.likes}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-3 w-3" /> {post._count?.comments || 0}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Active Members */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">สมาชิกที่ active</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/community/members")}
            >
              ดูทั้งหมด <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          <Card>
            <CardContent className="p-4 space-y-3">
              {activeMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 cursor-pointer hover:bg-muted/50 rounded-lg p-2 -mx-2 transition-colors"
                  onClick={() => router.push(`/community/members/${member.id}`)}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {member.name.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{member.name}</p>
                    <div className="flex items-center gap-2">
                      <Badge className={`text-[10px] px-1.5 py-0 ${roleColors[member.role]}`}>
                        {roleLabels[member.role]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {member.universityShortName}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <MessageSquare className="h-3 w-3" /> {member.postCount}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Quick Links */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">เมนูชุมชน</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push("/community/members")}
              >
                <Users className="mr-2 h-4 w-4 text-primary" />
                สมาชิกชุมชน
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push("/community/forum")}
              >
                <MessageSquare className="mr-2 h-4 w-4 text-primary" />
                กระดานสนทนา
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => router.push("/community/knowledge")}
              >
                <BookOpen className="mr-2 h-4 w-4 text-primary" />
                คลังความรู้
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
