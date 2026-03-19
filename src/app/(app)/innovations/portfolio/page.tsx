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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
import {
  Plus,
  Lightbulb,
  ExternalLink,
  Heart,
  MessageCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Innovation {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string | null;
  videoUrl: string | null;
  projectId: string | null;
  author: {
    id: string;
    name: string;
    university: { shortName: string };
  };
  project: { id: string; name: string } | null;
  votes: number;
  _count: { showcaseComments: number; innovationVotes: number };
  createdAt: string;
}

interface ProjectOption {
  id: string;
  name: string;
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

export default function PortfolioPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  const [innovations, setInnovations] = useState<Innovation[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "product",
    imageUrl: "",
    videoUrl: "",
    projectId: "",
  });

  useEffect(() => {
    fetch("/api/innovations")
      .then((r) => r.json())
      .then((data) => {
        const userId = session?.user?.id;
        // Show only current user's innovations in portfolio
        const myInnovations = userId
          ? data.filter((i: Innovation) => i.author.id === userId)
          : [];
        setInnovations(myInnovations);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) =>
        setProjects(
          Array.isArray(data)
            ? data.map((p: { id: string; name: string }) => ({
                id: p.id,
                name: p.name,
              }))
            : []
        )
      )
      .catch(() => {});
  }, [session?.user?.id]);

  const handleCreate = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast({ title: "กรุณากรอกชื่อและรายละเอียด", variant: "destructive" });
      return;
    }

    try {
      const res = await fetch("/api/innovations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          projectId: form.projectId || null,
          imageUrl: form.imageUrl || null,
          videoUrl: form.videoUrl || null,
        }),
      });
      if (res.ok) {
        toast({ title: "เพิ่มผลงานสำเร็จ" });
        setForm({
          title: "",
          description: "",
          category: "product",
          imageUrl: "",
          videoUrl: "",
          projectId: "",
        });
        setDialogOpen(false);
        // Refresh
        const data = await fetch("/api/innovations").then((r) => r.json());
        const userId = session?.user?.id;
        setInnovations(
          userId
            ? data.filter((i: Innovation) => i.author.id === userId)
            : []
        );
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Portfolio นวัตกรรม</h2>
          <p className="text-sm text-muted-foreground">
            ผลงานนวัตกรรมของฉัน
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              เพิ่มผลงาน
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>เพิ่มผลงานนวัตกรรม</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>ชื่อนวัตกรรม *</Label>
                <Input
                  placeholder="ชื่อนวัตกรรม..."
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>รายละเอียด *</Label>
                <Textarea
                  placeholder="อธิบายนวัตกรรมของคุณ..."
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>หมวดหมู่</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, category: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">ผลิตภัณฑ์</SelectItem>
                    <SelectItem value="process">กระบวนการ</SelectItem>
                    <SelectItem value="service">บริการ</SelectItem>
                    <SelectItem value="social">สังคม</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>URL รูปภาพ (ไม่บังคับ)</Label>
                <Input
                  placeholder="https://..."
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, imageUrl: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>URL วิดีโอ (ไม่บังคับ)</Label>
                <Input
                  placeholder="https://..."
                  value={form.videoUrl}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, videoUrl: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>เชื่อมกับโครงการ (ไม่บังคับ)</Label>
                <Select
                  value={form.projectId}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, projectId: v === "none" ? "" : v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="เลือกโครงการ..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">ไม่เชื่อมโครงการ</SelectItem>
                    {projects.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="w-full bg-primary hover:bg-primary/90"
                onClick={handleCreate}
              >
                เพิ่มผลงาน
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
      ) : innovations.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="rounded-full bg-muted p-6">
              <Lightbulb className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">ยังไม่มีผลงาน</h3>
            <p className="max-w-sm text-center text-sm text-muted-foreground">
              เริ่มเพิ่มผลงานนวัตกรรมของคุณ
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {innovations.map((item) => (
            <Card
              key={item.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/innovations/${item.id}`)}
            >
              {item.imageUrl && (
                <div className="aspect-video w-full overflow-hidden rounded-t-lg bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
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
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" />
                      {item.votes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="h-3 w-3" />
                      {item._count.showcaseComments}
                    </span>
                  </div>
                  {item.project && (
                    <span className="flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" />
                      {item.project.name}
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground mt-2">
                  {new Date(item.createdAt).toLocaleDateString("th-TH", {
                    day: "numeric",
                    month: "short",
                  })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
