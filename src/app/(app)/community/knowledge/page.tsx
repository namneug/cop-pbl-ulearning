"use client";

import React, { useEffect, useState, useCallback } from "react";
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
import {
  FileText,
  Video,
  Link2,
  FileCode,
  Plus,
  Download,
  ExternalLink,
  Search,
  BookOpen,
  Calendar,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Resource {
  id: string;
  title: string;
  description: string | null;
  type: string;
  url: string | null;
  fileUrl: string | null;
  downloads: number;
  createdAt: string;
  uploader: {
    name: string;
    university: { shortName: string };
  };
}

const typeLabels: Record<string, string> = {
  document: "เอกสาร",
  video: "วิดีโอ",
  link: "ลิงก์",
  template: "เทมเพลต",
};

const typeIcons: Record<string, React.ReactNode> = {
  document: <FileText className="h-5 w-5" />,
  video: <Video className="h-5 w-5" />,
  link: <Link2 className="h-5 w-5" />,
  template: <FileCode className="h-5 w-5" />,
};

const typeColors: Record<string, string> = {
  document: "bg-muted text-muted-foreground",
  video: "bg-muted text-muted-foreground",
  link: "bg-muted text-muted-foreground",
  template: "bg-muted text-muted-foreground",
};

export default function KnowledgePage() {
  const { toast } = useToast();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "document",
    url: "",
  });

  const fetchResources = useCallback(() => {
    const p = new URLSearchParams();
    if (filterType !== "all") p.set("type", filterType);
    if (searchQuery) p.set("search", searchQuery);

    fetch(`/api/resources?${p.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setResources(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filterType, searchQuery]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleCreate = async () => {
    if (!form.title.trim()) {
      toast({ title: "กรุณากรอกชื่อ", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast({ title: "อัปโหลดความรู้สำเร็จ" });
        setForm({ title: "", description: "", type: "document", url: "" });
        setDialogOpen(false);
        fetchResources();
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
          <h2 className="text-2xl font-bold">คลังความรู้</h2>
          <p className="text-sm text-muted-foreground">
            แหล่งรวมความรู้และทรัพยากรการเรียนรู้ของชุมชน
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              อัปโหลดความรู้
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>อัปโหลดความรู้ใหม่</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>ชื่อ</Label>
                <Input
                  placeholder="ชื่อเอกสาร/ความรู้..."
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>รายละเอียด</Label>
                <Textarea
                  placeholder="รายละเอียด..."
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>ประเภท</Label>
                <Select
                  value={form.type}
                  onValueChange={(v) => setForm((f) => ({ ...f, type: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(typeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>URL</Label>
                <Input
                  placeholder="https://..."
                  value={form.url}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, url: e.target.value }))
                  }
                />
              </div>
              <Button
                className="w-full bg-primary hover:bg-primary/90"
                onClick={handleCreate}
                disabled={creating}
              >
                {creating ? "กำลังอัปโหลด..." : "อัปโหลด"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="ค้นหาความรู้..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Badge
            variant={filterType === "all" ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setFilterType("all")}
          >
            ทั้งหมด
          </Badge>
          {Object.entries(typeLabels).map(([key, label]) => (
            <Badge
              key={key}
              variant={filterType === key ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => setFilterType(key)}
            >
              {label}
            </Badge>
          ))}
        </div>
      </div>

      {loading ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">กำลังโหลด...</p>
          </CardContent>
        </Card>
      ) : resources.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="rounded-full bg-muted p-6">
              <BookOpen className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">ไม่พบความรู้</h3>
            <p className="max-w-sm text-center text-sm text-muted-foreground">
              ยังไม่มีความรู้ในหมวดนี้ กดปุ่ม &ldquo;อัปโหลดความรู้&rdquo; เพื่อเพิ่มความรู้ใหม่
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {resources.map((resource) => (
            <Card key={resource.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start gap-3">
                  <div className={`rounded-lg p-2 ${typeColors[resource.type]}`}>
                    {typeIcons[resource.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-sm line-clamp-1">
                      {resource.title}
                    </CardTitle>
                    <Badge variant="outline" className="mt-1 text-[10px]">
                      {typeLabels[resource.type]}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {resource.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {resource.description}
                  </p>
                )}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{resource.uploader.name}</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(resource.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Download className="h-3 w-3" /> {resource.downloads} ดาวน์โหลด
                  </span>
                  {resource.url && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => window.open(resource.url!, "_blank")}
                    >
                      <ExternalLink className="mr-1 h-3 w-3" /> เปิด
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
