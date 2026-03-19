"use client";

import { useEffect, useState, useCallback } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Lightbulb,
  Heart,
  MessageCircle,
  Trophy,
  Star,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Innovation {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string | null;
  votes: number;
  author: {
    id: string;
    name: string;
    university: { shortName: string };
  };
  project: { id: string; name: string } | null;
  innovationVotes?: { userId: string }[];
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
  service: "bg-secondary text-secondary-foreground",
  social: "bg-secondary text-secondary-foreground",
};

export default function ShowcasePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  const [innovations, setInnovations] = useState<Innovation[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  const fetchInnovations = useCallback(() => {
    const params = new URLSearchParams();
    if (category !== "all") params.set("category", category);
    params.set("sort", sortBy);

    fetch(`/api/innovations?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setInnovations(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [category, sortBy]);

  // Reset voted state when user changes
  useEffect(() => {
    if (!session?.user?.id) setVotedIds(new Set());
  }, [session?.user?.id]);

  useEffect(() => {
    fetchInnovations();
  }, [fetchInnovations]);

  const handleVote = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!session?.user?.id) {
      toast({ title: "กรุณาเข้าสู่ระบบ", variant: "destructive" });
      return;
    }

    try {
      const res = await fetch(`/api/innovations/${id}/vote`, {
        method: "POST",
      });
      const data = await res.json();

      // Optimistic update
      setInnovations((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                votes: data.voted ? item.votes + 1 : item.votes - 1,
              }
            : item
        )
      );

      setVotedIds((prev) => {
        const next = new Set(prev);
        if (data.voted) next.add(id);
        else next.delete(id);
        return next;
      });

      toast({ title: data.voted ? "โหวตแล้ว!" : "ยกเลิกโหวต" });
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
  };

  // Top 3 by votes
  const featured = [...innovations]
    .sort((a, b) => b.votes - a.votes)
    .slice(0, 3)
    .filter((i) => i.votes > 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Showcase Gallery</h2>
        <p className="text-sm text-muted-foreground">
          จัดแสดงผลงานนวัตกรรมทั้งหมด
        </p>
      </div>

      {/* Featured Section */}
      {featured.length > 0 && (
        <Card className="border-primary/20 bg-muted">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Trophy className="h-5 w-5" />
              ผลงานยอดนิยม
            </CardTitle>
            <CardDescription>ผลงานที่ได้รับโหวตสูงสุด</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
              {featured.map((item, idx) => (
                <div
                  key={item.id}
                  className="relative cursor-pointer rounded-lg border bg-background p-4 hover:shadow-md transition-shadow"
                  onClick={() => router.push(`/innovations/${item.id}`)}
                >
                  <div className="absolute -top-2 -left-2">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white ${
                        idx === 0
                          ? "bg-primary"
                          : idx === 1
                            ? "bg-muted-foreground"
                            : "bg-primary/60"
                      }`}
                    >
                      {idx + 1}
                    </div>
                  </div>
                  <h4 className="font-medium text-sm line-clamp-1 mt-1">
                    {item.title}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-muted-foreground">
                      {item.author.name}
                    </span>
                    <span className="flex items-center gap-1 text-xs font-medium text-primary">
                      <Star className="h-3 w-3 fill-current" />
                      {item.votes}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="หมวดหมู่" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทุกหมวดหมู่</SelectItem>
            <SelectItem value="product">ผลิตภัณฑ์</SelectItem>
            <SelectItem value="process">กระบวนการ</SelectItem>
            <SelectItem value="service">บริการ</SelectItem>
            <SelectItem value="social">สังคม</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="เรียงตาม" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">ใหม่สุด</SelectItem>
            <SelectItem value="votes">โหวตมากสุด</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12">
            <Lightbulb className="h-12 w-12 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">กำลังโหลด...</p>
          </CardContent>
        </Card>
      ) : innovations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="rounded-full bg-muted p-6">
              <Lightbulb className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">ยังไม่มีผลงาน</h3>
            <p className="max-w-sm text-center text-sm text-muted-foreground">
              ยังไม่มีผลงานนวัตกรรมในระบบ
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {innovations.map((item) => (
            <Card
              key={item.id}
              className="cursor-pointer hover:shadow-md transition-shadow group"
              onClick={() => router.push(`/innovations/${item.id}`)}
            >
              {item.imageUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-t-lg bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ) : (
                <div className="aspect-video w-full overflow-hidden rounded-t-lg bg-muted flex items-center justify-center">
                  <Lightbulb className="h-12 w-12 text-muted-foreground/40" />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base line-clamp-1">
                    {item.title}
                  </CardTitle>
                  <Badge className={categoryColors[item.category]}>
                    {categoryLabels[item.category] || item.category}
                  </Badge>
                </div>
                <CardDescription className="line-clamp-2">
                  {item.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs font-medium">
                      {item.author.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {item.author.university.shortName}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 gap-1 text-xs ${
                        votedIds.has(item.id)
                          ? "text-red-500"
                          : "text-muted-foreground"
                      }`}
                      onClick={(e) => handleVote(item.id, e)}
                    >
                      <Heart
                        className={`h-4 w-4 ${votedIds.has(item.id) ? "fill-current" : ""}`}
                      />
                      {item.votes}
                    </Button>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MessageCircle className="h-3.5 w-3.5" />
                      {item._count.showcaseComments}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
