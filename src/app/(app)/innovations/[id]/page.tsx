"use client";

import { useEffect, useState, use } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowLeft,
  Heart,
  MessageCircle,
  ExternalLink,
  FileText,
  Send,
  Video,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface InnovationDetail {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string | null;
  videoUrl: string | null;
  votes: number;
  author: {
    id: string;
    name: string;
    university: { shortName: string };
  };
  project: {
    id: string;
    name: string;
    submissions: {
      id: string;
      title: string;
      version: number;
      fileUrl: string | null;
      createdAt: string;
    }[];
  } | null;
  showcaseComments: {
    id: string;
    content: string;
    author: { id: string; name: string };
    createdAt: string;
  }[];
  innovationVotes: { userId: string }[];
  _count: { showcaseComments: number; innovationVotes: number };
  createdAt: string;
}

const categoryLabels: Record<string, string> = {
  product: "ผลิตภัณฑ์",
  process: "กระบวนการ",
  service: "บริการ",
  social: "สังคม",
};

const categoryColors: Record<string, string> = {
  product: "bg-secondary text-secondary-foreground",
  process: "bg-secondary text-secondary-foreground",
  service: "bg-primary/10 text-primary",
  social: "bg-secondary text-secondary-foreground",
};

export default function InnovationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  const [innovation, setInnovation] = useState<InnovationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/innovations/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setLoading(false);
          return;
        }
        setInnovation(data);
        if (session?.user?.id) {
          setHasVoted(
            data.innovationVotes?.some(
              (v: { userId: string }) => v.userId === session.user.id
            ) ?? false
          );
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id, session?.user?.id]);

  const handleVote = async () => {
    if (!session?.user?.id) {
      toast({ title: "กรุณาเข้าสู่ระบบ", variant: "destructive" });
      return;
    }

    try {
      const res = await fetch(`/api/innovations/${id}/vote`, {
        method: "POST",
      });
      const data = await res.json();
      setHasVoted(data.voted);
      setInnovation((prev) =>
        prev
          ? {
              ...prev,
              votes: data.voted ? prev.votes + 1 : prev.votes - 1,
            }
          : prev
      );
      toast({ title: data.voted ? "โหวตแล้ว!" : "ยกเลิกโหวต" });
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);

    try {
      const res = await fetch(`/api/innovations/${id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText }),
      });
      if (res.ok) {
        const newComment = await res.json();
        setInnovation((prev) =>
          prev
            ? {
                ...prev,
                showcaseComments: [newComment, ...prev.showcaseComments],
                _count: {
                  ...prev._count,
                  showcaseComments: prev._count.showcaseComments + 1,
                },
              }
            : prev
        );
        setCommentText("");
        toast({ title: "แสดงความคิดเห็นสำเร็จ" });
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setSubmitting(false);
  };

  if (loading) {
    return <p className="text-sm text-muted-foreground">กำลังโหลด...</p>;
  }

  if (!innovation) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          กลับ
        </Button>
        <p className="text-sm text-muted-foreground">ไม่พบผลงาน</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        กลับ
      </Button>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          {/* Image / Video */}
          {innovation.imageUrl && (
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={innovation.imageUrl}
                alt={innovation.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-xl">
                    {innovation.title}
                  </CardTitle>
                  <CardDescription className="mt-1">
                    โดย {innovation.author.name} ({innovation.author.university.shortName})
                    {" · "}
                    {new Date(innovation.createdAt).toLocaleDateString("th-TH", {
                      day: "numeric",
                      month: "long",
                    })}
                  </CardDescription>
                </div>
                <Badge className={categoryColors[innovation.category]}>
                  {categoryLabels[innovation.category] || innovation.category}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm">
                {innovation.description}
              </p>

              {innovation.videoUrl && (
                <div className="mt-4">
                  <a
                    href={innovation.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                  >
                    <Video className="h-4 w-4" />
                    ดูวิดีโอ
                  </a>
                </div>
              )}

              <div className="flex items-center gap-4 mt-6 pt-4 border-t">
                <Button
                  variant={hasVoted ? "default" : "outline"}
                  size="sm"
                  className={hasVoted ? "bg-red-500 hover:bg-red-600" : ""}
                  onClick={handleVote}
                >
                  <Heart
                    className={`mr-2 h-4 w-4 ${hasVoted ? "fill-current" : ""}`}
                  />
                  {hasVoted ? "โหวตแล้ว" : "โหวต"} ({innovation.votes})
                </Button>
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MessageCircle className="h-4 w-4" />
                  {innovation._count.showcaseComments} ความคิดเห็น
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Comments */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">ความคิดเห็น</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {session?.user && (
                <div className="flex gap-2">
                  <Textarea
                    placeholder="เขียนความคิดเห็น..."
                    rows={2}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    size="icon"
                    className="bg-primary hover:bg-primary/90 shrink-0"
                    onClick={handleComment}
                    disabled={submitting || !commentText.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {innovation.showcaseComments.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  ยังไม่มีความคิดเห็น
                </p>
              ) : (
                <div className="space-y-3">
                  {innovation.showcaseComments.map((comment) => (
                    <div
                      key={comment.id}
                      className="rounded-lg border p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">
                          {comment.author.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(comment.createdAt).toLocaleDateString(
                            "th-TH",
                            {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {comment.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-4">
          {/* Project Link */}
          {innovation.project && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">โครงการต้นทาง</CardTitle>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() =>
                    router.push(`/projects/${innovation.project!.id}`)
                  }
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {innovation.project.name}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Version History from Project Submissions */}
          {innovation.project &&
            innovation.project.submissions.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Version History</CardTitle>
                  <CardDescription>
                    จาก submissions ของโครงการ
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {innovation.project.submissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="flex items-center justify-between rounded-lg border p-2"
                      >
                        <div>
                          <p className="text-xs font-medium">{sub.title}</p>
                          <p className="text-[10px] text-muted-foreground">
                            v{sub.version} ·{" "}
                            {new Date(sub.createdAt).toLocaleDateString(
                              "th-TH",
                              { day: "numeric", month: "short" }
                            )}
                          </p>
                        </div>
                        {sub.fileUrl && (
                          <a
                            href={sub.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <FileText className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
        </div>
      </div>
    </div>
  );
}
