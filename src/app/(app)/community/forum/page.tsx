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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MessageSquare, Plus, ThumbsUp, Users, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

export default function ForumPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "general",
  });

  const fetchPosts = () => {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((data) => {
        setPosts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const filteredPosts =
    filter === "all" ? posts : posts.filter((p) => p.category === filter);

  const handleCreate = async () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast({ title: "กรุณากรอกข้อมูลให้ครบ", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast({ title: "สร้างกระทู้สำเร็จ" });
        setForm({ title: "", content: "", category: "general" });
        setDialogOpen(false);
        fetchPosts();
      } else {
        toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setCreating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">กระดานสนทนา</h2>
          <p className="text-sm text-muted-foreground">
            แลกเปลี่ยนเรียนรู้ร่วมกันในชุมชน CoP-PBL
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              สร้างกระทู้ใหม่
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>สร้างกระทู้ใหม่</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>หัวข้อ</Label>
                <Input
                  placeholder="พิมพ์หัวข้อกระทู้..."
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>เนื้อหา</Label>
                <Textarea
                  placeholder="พิมพ์เนื้อหา..."
                  rows={5}
                  value={form.content}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, content: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>หมวดหมู่</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(categoryLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="w-full bg-primary hover:bg-primary/90"
                onClick={handleCreate}
                disabled={creating}
              >
                {creating ? "กำลังสร้าง..." : "สร้างกระทู้"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge
          variant={filter === "all" ? "default" : "outline"}
          className="cursor-pointer"
          onClick={() => setFilter("all")}
        >
          ทั้งหมด
        </Badge>
        {Object.entries(categoryLabels).map(([key, label]) => (
          <Badge
            key={key}
            variant={filter === key ? "default" : "outline"}
            className={`cursor-pointer ${filter === key ? "" : "hover:bg-muted"}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </Badge>
        ))}
      </div>

      <div className="space-y-4">
        {loading ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-12">
              <Users className="h-12 w-12 text-muted-foreground animate-pulse" />
              <p className="text-muted-foreground">กำลังโหลดกระทู้...</p>
            </CardContent>
          </Card>
        ) : filteredPosts.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-12">
              <MessageSquare className="h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">ไม่มีกระทู้ในหมวดหมู่นี้</p>
            </CardContent>
          </Card>
        ) : (
          filteredPosts.map((post) => (
            <Card
              key={post.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/community/forum/${post.id}`)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{post.title}</CardTitle>
                  <Badge className={categoryColors[post.category] || categoryColors.general}>
                    {categoryLabels[post.category] || post.category}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {post.content}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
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
          ))
        )}
      </div>
    </div>
  );
}
