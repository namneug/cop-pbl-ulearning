"use client";

import { useEffect, useState, useCallback } from "react";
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
  Plus,
  FolderKanban,
  Calendar,
  Users,
  Search,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  progress: number;
  startDate: string | null;
  endDate: string | null;
  _count: { tasks: number; members: number };
}

interface StudentOption {
  id: string;
  name: string;
  universityShortName: string;
}

const statusLabels: Record<string, string> = {
  planning: "วางแผน",
  in_progress: "กำลังดำเนินการ",
  review: "รีวิว",
  completed: "เสร็จสิ้น",
};

const statusColors: Record<string, string> = {
  planning: "bg-secondary text-secondary-foreground",
  in_progress: "bg-primary/10 text-primary",
  review: "bg-accent text-accent-foreground",
  completed: "bg-primary/15 text-primary",
};

const progressColors: Record<string, string> = {
  planning: "bg-muted-foreground/40",
  in_progress: "bg-primary/70",
  review: "bg-primary/50",
  completed: "bg-primary",
};

export default function ProjectsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    memberIds: [] as string[],
    milestones: [] as { title: string; dueDate: string }[],
  });
  const [newMilestone, setNewMilestone] = useState({ title: "", dueDate: "" });

  const fetchProjects = useCallback(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => {
        setProjects(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    fetch("/api/members")
      .then((r) => r.json())
      .then((data) => {
        setStudents(
          data
            .filter((m: { role: string }) => m.role === "student")
            .map((m: { id: string; name: string; universityShortName: string }) => ({
              id: m.id,
              name: m.name,
              universityShortName: m.universityShortName,
            }))
        );
      })
      .catch(() => {});
  }, []);

  const handleCreate = async () => {
    if (!form.name.trim() || !form.description.trim()) {
      toast({ title: "กรุณากรอกข้อมูลให้ครบ", variant: "destructive" });
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast({ title: "สร้างโครงการสำเร็จ" });
        setForm({ name: "", description: "", startDate: "", endDate: "", memberIds: [], milestones: [] });
        setDialogOpen(false);
        fetchProjects();
      } else {
        toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setCreating(false);
  };

  const toggleMember = (id: string) => {
    setForm((f) => ({
      ...f,
      memberIds: f.memberIds.includes(id)
        ? f.memberIds.filter((m) => m !== id)
        : [...f.memberIds, id],
    }));
  };

  const filtered = searchQuery
    ? projects.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : projects;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">โครงการ PBL</h2>
          <p className="text-sm text-muted-foreground">
            จัดการโครงการการเรียนรู้โดยใช้โครงการเป็นฐาน
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              สร้างโครงการใหม่
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>สร้างโครงการใหม่</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>ชื่อโครงการ</Label>
                <Input
                  placeholder="ชื่อโครงการ..."
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>รายละเอียด</Label>
                <Textarea
                  placeholder="รายละเอียดโครงการ..."
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, description: e.target.value }))
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>วันเริ่มต้น</Label>
                  <Input
                    type="date"
                    value={form.startDate}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, startDate: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>วันสิ้นสุด</Label>
                  <Input
                    type="date"
                    value={form.endDate}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, endDate: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>เลือกสมาชิก ({form.memberIds.length} คน)</Label>
                <div className="max-h-48 overflow-y-auto rounded-md border p-2 space-y-1">
                  {students.map((s) => (
                    <label
                      key={s.id}
                      className="flex items-center gap-2 rounded-md p-1.5 hover:bg-muted cursor-pointer text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={form.memberIds.includes(s.id)}
                        onChange={() => toggleMember(s.id)}
                        className="rounded"
                      />
                      <span>{s.name}</span>
                      <span className="text-xs text-muted-foreground ml-auto">
                        {s.universityShortName}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Milestones เริ่มต้น ({form.milestones.length})</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="ชื่อ milestone..."
                    value={newMilestone.title}
                    onChange={(e) =>
                      setNewMilestone((m) => ({ ...m, title: e.target.value }))
                    }
                    className="flex-1"
                  />
                  <Input
                    type="date"
                    value={newMilestone.dueDate}
                    onChange={(e) =>
                      setNewMilestone((m) => ({ ...m, dueDate: e.target.value }))
                    }
                    className="w-36"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    onClick={() => {
                      if (newMilestone.title.trim() && newMilestone.dueDate) {
                        setForm((f) => ({
                          ...f,
                          milestones: [...f.milestones, { ...newMilestone }],
                        }));
                        setNewMilestone({ title: "", dueDate: "" });
                      }
                    }}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {form.milestones.length > 0 && (
                  <div className="space-y-1 rounded-md border p-2">
                    {form.milestones.map((ms, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded p-1.5 text-sm hover:bg-muted"
                      >
                        <span>{ms.title}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {new Date(ms.dueDate).toLocaleDateString("th-TH", {
                              day: "numeric",
                              month: "short",
                            })}
                          </span>
                          <button
                            type="button"
                            className="text-xs text-red-500 hover:text-red-700"
                            onClick={() =>
                              setForm((f) => ({
                                ...f,
                                milestones: f.milestones.filter((_, i) => i !== idx),
                              }))
                            }
                          >
                            ลบ
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <Button
                className="w-full bg-primary hover:bg-primary/90"
                onClick={handleCreate}
                disabled={creating}
              >
                {creating ? "กำลังสร้าง..." : "สร้างโครงการ"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="ค้นหาโครงการ..."
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {loading ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12">
            <FolderKanban className="h-12 w-12 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">กำลังโหลด...</p>
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-16">
            <div className="rounded-full bg-muted p-6">
              <FolderKanban className="h-12 w-12 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">ไม่พบโครงการ</h3>
            <p className="max-w-sm text-center text-sm text-muted-foreground">
              ยังไม่มีโครงการ กดปุ่ม &ldquo;สร้างโครงการใหม่&rdquo; เพื่อเริ่มต้น
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <Card
              key={project.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => router.push(`/projects/${project.id}`)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base line-clamp-1">
                    {project.name}
                  </CardTitle>
                  <Badge className={statusColors[project.status]}>
                    {statusLabels[project.status] || project.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {project.description}
                </p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">ความคืบหน้า</span>
                    <span className="font-medium">{project.progress}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted">
                    <div
                      className={`h-2 rounded-full transition-all ${progressColors[project.status] || "bg-primary/70"}`}
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {project._count.members} สมาชิก
                  </span>
                  {project.startDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(project.startDate).toLocaleDateString("th-TH", {
                        day: "numeric",
                        month: "short",
                      })}
                      {project.endDate &&
                        ` - ${new Date(project.endDate).toLocaleDateString("th-TH", {
                          day: "numeric",
                          month: "short",
                        })}`}
                    </span>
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
