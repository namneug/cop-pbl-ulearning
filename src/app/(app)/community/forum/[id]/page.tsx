"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, MessageSquare, ThumbsUp, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PostDetail {
  id: string;
  title: string;
  content: string;
  category: string;
  likes: number;
  attachments: string | null;
  createdAt: string;
  author: {
    id: string;
    name: string;
    role: string;
    university: { name: string; shortName: string };
  };
  comments: {
    id: string;
    content: string;
    createdAt: string;
    author: {
      id: string;
      name: string;
      role: string;
      university: { shortName: string };
    };
  }[];
  postLikes: { userId: string }[];
  _count: { comments: number; postLikes: number };
}

const categoryLabels: Record<string, string> = {
  general: "ทั่วไป",
  knowledge: "แบ่งปันความรู้",
  question: "ถามตอบ",
  resource: "ทรัพยากร",
};

const categoryColors: Record<string, string> = {
  general: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  knowledge: "bg-primary/10 text-primary",
  question: "bg-secondary text-secondary-foreground",
  resource: "bg-accent text-accent-foreground",
};

const roleLabels: Record<string, string> = {
  student: "นักศึกษา",
  instructor: "อาจารย์",
  expert: "ผู้เชี่ยวชาญ",
  admin: "ผู้ดูแลระบบ",
};

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [liking, setLiking] = useState(false);

  const fetchPost = React.useCallback(() => {
    fetch(`/api/posts/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setPost(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  const userLiked = post?.postLikes?.some(
    (l) => l.userId === session?.user?.id
  );

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    try {
      const res = await fetch(`/api/posts/${params.id}/like`, {
        method: "POST",
      });
      if (res.ok) {
        fetchPost();
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setLiking(false);
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/posts/${params.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: comment }),
      });
      if (res.ok) {
        setComment("");
        fetchPost();
        toast({ title: "แสดงความคิดเห็นสำเร็จ" });
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">กำลังโหลด...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <p className="text-muted-foreground">ไม่พบกระทู้</p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> ย้อนกลับ
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.push("/community/forum")}>
        <ArrowLeft className="mr-2 h-4 w-4" /> กลับไปกระดานสนทนา
      </Button>

      {/* Post Content */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-xl">{post.title}</CardTitle>
            <Badge className={categoryColors[post.category]}>
              {categoryLabels[post.category] || post.category}
            </Badge>
          </div>
          <div className="flex items-center gap-3 pt-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {post.author.name.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">
                {post.author.name}{" "}
                <span className="text-xs text-muted-foreground">
                  ({roleLabels[post.author.role]}, {post.author.university.shortName})
                </span>
              </p>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(post.createdAt).toLocaleDateString("th-TH", {
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm whitespace-pre-wrap leading-relaxed">
            {post.content}
          </p>
          <Separator />
          <div className="flex items-center gap-4">
            <Button
              variant={userLiked ? "default" : "outline"}
              size="sm"
              onClick={handleLike}
              disabled={liking}
              className={userLiked ? "bg-primary hover:bg-primary/90" : ""}
            >
              <ThumbsUp className="mr-2 h-4 w-4" />
              {post._count.postLikes} ถูกใจ
            </Button>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <MessageSquare className="h-4 w-4" />
              {post._count.comments} ความคิดเห็น
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Comments */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            ความคิดเห็น ({post.comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {post.comments.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              ยังไม่มีความคิดเห็น
            </p>
          )}
          {post.comments.map((c) => (
            <div key={c.id} className="flex gap-3">
              <Avatar className="h-8 w-8 flex-shrink-0">
                <AvatarFallback className="bg-muted text-xs">
                  {c.author.name.slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 rounded-lg border p-3">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium">{c.author.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {c.author.university.shortName}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(c.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                  </span>
                </div>
                <p className="text-sm">{c.content}</p>
              </div>
            </div>
          ))}

          <Separator />

          {/* New Comment */}
          <div className="flex gap-3">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {session?.user?.name?.slice(0, 2) || "?"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <Textarea
                placeholder="พิมพ์ความคิดเห็น..."
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <Button
                size="sm"
                className="bg-primary hover:bg-primary/90"
                onClick={handleComment}
                disabled={submitting || !comment.trim()}
              >
                <Send className="mr-2 h-4 w-4" />
                {submitting ? "กำลังส่ง..." : "แสดงความคิดเห็น"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
