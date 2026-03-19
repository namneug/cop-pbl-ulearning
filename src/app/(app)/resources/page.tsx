"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen,
  FileText,
  Video,
  Link as LinkIcon,
  FileSpreadsheet,
  Download,
  Plus,
  Search,
  ExternalLink,
} from "lucide-react";

interface Resource {
  id: string;
  title: string;
  description: string | null;
  type: string;
  url: string | null;
  category: string;
  downloads: number;
  createdAt: string;
  uploader: {
    name: string;
    university: { shortName: string } | null;
  };
}

const typeIcons: Record<string, React.ElementType> = {
  document: FileText,
  video: Video,
  link: LinkIcon,
  template: FileSpreadsheet,
};

const typeLabels: Record<string, string> = {
  document: "เอกสาร",
  video: "วิดีโอ",
  link: "ลิงก์",
  template: "เทมเพลต",
};

export default function ResourcesPage() {
  const { toast } = useToast();
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newType, setNewType] = useState("document");
  const [newUrl, setNewUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchResources = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterType !== "all") params.set("type", filterType);
    fetch(`/api/resources?${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setResources(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchResources();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterType]);

  const handleSearch = () => {
    setLoading(true);
    fetchResources();
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) {
      toast({ title: "กรุณากรอกชื่อทรัพยากร", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          description: newDescription,
          type: newType,
          url: newUrl,
        }),
      });
      if (res.ok) {
        toast({ title: "เพิ่มทรัพยากรสำเร็จ" });
        setDialogOpen(false);
        setNewTitle("");
        setNewDescription("");
        setNewUrl("");
        fetchResources();
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setSubmitting(false);
  };

  // Static fallback resources when DB is empty
  const staticResources = [
    {
      title: "คู่มือการจัดการเรียนรู้แบบ PBL",
      description:
        "เอกสารแนะนำหลักการและวิธีการจัดการเรียนรู้แบบ Problem-Based Learning",
      type: "document",
      category: "การเรียนรู้",
    },
    {
      title: "วิดีโอสอน Arduino สำหรับ IoT เบื้องต้น",
      description: "ชุดวิดีโอสอนการใช้งาน Arduino สำหรับพัฒนาโครงงาน IoT",
      type: "video",
      category: "เทคโนโลยี",
    },
    {
      title: "แหล่งข้อมูล Design Thinking",
      description:
        "รวมลิงก์แหล่งข้อมูลเกี่ยวกับ Design Thinking สำหรับการออกแบบนวัตกรรม",
      type: "link",
      category: "นวัตกรรม",
    },
    {
      title: "เทมเพลตรายงานโครงงานนวัตกรรม",
      description: "แม่แบบสำหรับเขียนรายงานโครงงานนวัตกรรม ครบทุกหัวข้อ",
      type: "template",
      category: "วิชาการ",
    },
    {
      title: "บทความวิจัย: CoP ในบริบทอุดมศึกษาไทย",
      description:
        "บทความวิจัยเกี่ยวกับการประยุกต์ใช้ Community of Practice ในมหาวิทยาลัยไทย",
      type: "document",
      category: "วิจัย",
    },
  ];

  const displayResources =
    resources.length > 0
      ? resources
      : !loading
        ? staticResources.map((r, i) => ({
            id: `static-${i}`,
            ...r,
            url: null,
            downloads: 0,
            createdAt: new Date().toISOString(),
            uploader: { name: "ระบบ", university: null },
          }))
        : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">ทรัพยากรการเรียนรู้</h2>
          <p className="text-sm text-muted-foreground">
            สื่อและแหล่งเรียนรู้สำหรับการพัฒนานวัตกรรม
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              เพิ่มทรัพยากร
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>เพิ่มทรัพยากรใหม่</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <Input
                placeholder="ชื่อทรัพยากร"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <Textarea
                placeholder="คำอธิบาย (ไม่บังคับ)"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={3}
              />
              <Select value={newType} onValueChange={setNewType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="document">เอกสาร</SelectItem>
                  <SelectItem value="video">วิดีโอ</SelectItem>
                  <SelectItem value="link">ลิงก์</SelectItem>
                  <SelectItem value="template">เทมเพลต</SelectItem>
                </SelectContent>
              </Select>
              <Input
                placeholder="URL (ไม่บังคับ)"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
              />
              <Button
                className="w-full"
                onClick={handleCreate}
                disabled={submitting}
              >
                {submitting ? "กำลังบันทึก..." : "บันทึก"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="ค้นหาทรัพยากร..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">ทั้งหมด</SelectItem>
            <SelectItem value="document">เอกสาร</SelectItem>
            <SelectItem value="video">วิดีโอ</SelectItem>
            <SelectItem value="link">ลิงก์</SelectItem>
            <SelectItem value="template">เทมเพลต</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Resources Grid */}
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6 space-y-3">
                <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : displayResources.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="rounded-full bg-muted p-6">
              <BookOpen className="h-12 w-12 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold">ไม่พบทรัพยากร</h3>
            <p className="text-sm text-muted-foreground">
              ลองค้นหาด้วยคำอื่น หรือเพิ่มทรัพยากรใหม่
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {displayResources.map((resource) => {
            const Icon = typeIcons[resource.type] || FileText;
            return (
              <Card
                key={resource.id}
                className="hover:shadow-md transition-shadow"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <Icon className="h-5 w-5 shrink-0 text-primary" />
                    <Badge variant="outline">{typeLabels[resource.type]}</Badge>
                  </div>
                  <CardTitle className="text-base">{resource.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {resource.description || "ไม่มีคำอธิบาย"}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{resource.category}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {resource.uploader.name}
                      </span>
                    </div>
                    {resource.url ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(resource.url!, "_blank")}
                      >
                        <ExternalLink className="mr-1 h-3 w-3" />
                        เปิด
                      </Button>
                    ) : (
                      <Button size="sm" variant="ghost">
                        <Download className="mr-1 h-3 w-3" />
                        ดาวน์โหลด
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
