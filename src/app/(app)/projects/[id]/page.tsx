"use client";

import React, { useEffect, useState, useCallback } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Plus,
  CheckCircle2,
  Circle,
  GripVertical,
  Clock,
  FileUp,
  Download,
  Milestone as MilestoneIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// --- Types ---
interface ProjectMember {
  id: string;
  userId: string;
  role: string;
  user: {
    id: string;
    name: string;
    avatar: string | null;
    role: string;
    university: { shortName: string };
  } | null;
}

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  assigneeId: string | null;
  assignee: { id: string; name: string; avatar: string | null } | null;
  dueDate: string | null;
  order: number;
}

interface MilestoneType {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

interface Submission {
  id: string;
  title: string;
  description: string | null;
  fileUrl: string | null;
  version: number;
  createdAt: string;
  submitter: { id: string; name: string };
}

interface ProjectDetail {
  id: string;
  name: string;
  description: string;
  status: string;
  progress: number;
  startDate: string | null;
  endDate: string | null;
  ownerId: string;
  members: ProjectMember[];
  tasks: Task[];
  milestones: MilestoneType[];
  submissions: Submission[];
  _count: { tasks: number; members: number };
}

// --- Constants ---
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

const kanbanColumns = [
  { key: "todo", label: "รอดำเนินการ", color: "border-border" },
  { key: "in_progress", label: "กำลังทำ", color: "border-primary/40" },
  { key: "review", label: "รีวิว", color: "border-primary/25" },
  { key: "done", label: "เสร็จแล้ว", color: "border-primary" },
];

const priorityLabels: Record<string, string> = {
  high: "สูง",
  medium: "กลาง",
  low: "ต่ำ",
};

const priorityColors: Record<string, string> = {
  high: "bg-destructive/10 text-destructive",
  medium: "bg-accent text-accent-foreground",
  low: "bg-secondary text-secondary-foreground",
};

const memberRoleLabels: Record<string, string> = {
  owner: "หัวหน้า",
  member: "สมาชิก",
};

const userRoleLabels: Record<string, string> = {
  student: "นักศึกษา",
  instructor: "อาจารย์",
  expert: "ผู้เชี่ยวชาญ",
  admin: "ผู้ดูแลระบบ",
};

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  useSession();
  const { toast } = useToast();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);

  // Task dialog state
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    status: "todo",
    priority: "medium",
    assigneeId: "",
    dueDate: "",
  });
  const [savingTask, setSavingTask] = useState(false);

  // Submission dialog state
  const [submissionDialogOpen, setSubmissionDialogOpen] = useState(false);
  const [submissionForm, setSubmissionForm] = useState({
    title: "",
    description: "",
    fileUrl: "",
  });
  const [savingSubmission, setSavingSubmission] = useState(false);

  // Drag state for Kanban
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const fetchProject = useCallback(() => {
    fetch(`/api/projects/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) {
          setProject(null);
        } else {
          setProject(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  // --- Task handlers ---
  const openNewTask = (status: string) => {
    setEditingTask(null);
    setTaskForm({
      title: "",
      description: "",
      status,
      priority: "medium",
      assigneeId: "",
      dueDate: "",
    });
    setTaskDialogOpen(true);
  };

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
      assigneeId: task.assigneeId || "",
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
    });
    setTaskDialogOpen(true);
  };

  const handleSaveTask = async () => {
    if (!taskForm.title.trim()) {
      toast({ title: "กรุณากรอกชื่องาน", variant: "destructive" });
      return;
    }
    setSavingTask(true);
    try {
      const url = editingTask
        ? `/api/tasks/${editingTask.id}`
        : `/api/projects/${params.id}/tasks`;
      const method = editingTask ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...taskForm,
          assigneeId: taskForm.assigneeId || null,
          dueDate: taskForm.dueDate || null,
        }),
      });
      if (res.ok) {
        toast({ title: editingTask ? "อัปเดตงานสำเร็จ" : "สร้างงานสำเร็จ" });
        setTaskDialogOpen(false);
        fetchProject();
      } else {
        toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setSavingTask(false);
  };

  // --- Drag & Drop ---
  const handleDragStart = (taskId: string) => {
    setDraggedTaskId(taskId);
  };

  const handleDrop = async (newStatus: string) => {
    if (!draggedTaskId) return;

    const task = project?.tasks.find((t) => t.id === draggedTaskId);
    if (!task || task.status === newStatus) {
      setDraggedTaskId(null);
      return;
    }

    // Optimistic update
    setProject((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === draggedTaskId ? { ...t, status: newStatus } : t
        ),
      };
    });

    try {
      await fetch(`/api/tasks/${draggedTaskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchProject();
    } catch {
      fetchProject(); // Revert on error
    }
    setDraggedTaskId(null);
  };

  // --- Quick status move (for mobile) ---
  const handleQuickMove = async (taskId: string, currentStatus: string) => {
    const statusOrder = ["todo", "in_progress", "review", "done"];
    const currentIdx = statusOrder.indexOf(currentStatus);
    if (currentIdx >= statusOrder.length - 1) return;
    const newStatus = statusOrder[currentIdx + 1];

    setProject((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, status: newStatus } : t
        ),
      };
    });

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchProject();
    } catch {
      fetchProject();
    }
  };

  // --- Submission handlers ---
  const handleSubmission = async () => {
    if (!submissionForm.title.trim()) {
      toast({ title: "กรุณากรอกหัวข้อ", variant: "destructive" });
      return;
    }
    setSavingSubmission(true);
    try {
      const res = await fetch(`/api/projects/${params.id}/submissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionForm),
      });
      if (res.ok) {
        toast({ title: "ส่งผลงานสำเร็จ" });
        setSubmissionForm({ title: "", description: "", fileUrl: "" });
        setSubmissionDialogOpen(false);
        fetchProject();
      } else {
        toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
    setSavingSubmission(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">กำลังโหลด...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <p className="text-muted-foreground">ไม่พบโครงการ</p>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> ย้อนกลับ
        </Button>
      </div>
    );
  }

  const tasksByStatus = kanbanColumns.map((col) => ({
    ...col,
    tasks: project.tasks.filter((t) => t.status === col.key),
  }));

  const doneCount = project.tasks.filter((t) => t.status === "done").length;
  const totalTasks = project.tasks.length;

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={() => router.push("/projects")}>
        <ArrowLeft className="mr-2 h-4 w-4" /> กลับไปรายการโครงการ
      </Button>

      {/* Project Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{project.name}</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {project.description}
          </p>
        </div>
        <Badge className={statusColors[project.status]}>
          {statusLabels[project.status] || project.status}
        </Badge>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap">
          <TabsTrigger value="overview">ภาพรวม</TabsTrigger>
          <TabsTrigger value="kanban">งาน (Kanban)</TabsTrigger>
          <TabsTrigger value="submissions">ส่งผลงาน</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="members">สมาชิก</TabsTrigger>
        </TabsList>

        {/* ========== TAB: Overview ========== */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-bold text-primary">
                  {project.progress}%
                </p>
                <p className="text-xs text-muted-foreground mt-1">ความคืบหน้า</p>
                <div className="h-2 w-full rounded-full bg-muted mt-2">
                  <div
                    className="h-2 rounded-full bg-primary transition-all"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-bold">{project._count.members}</p>
                <p className="text-xs text-muted-foreground mt-1">สมาชิก</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-3xl font-bold">
                  {doneCount}/{totalTasks}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  งานที่เสร็จแล้ว
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Dates */}
          {(project.startDate || project.endDate) && (
            <Card>
              <CardContent className="p-4 flex items-center gap-4 text-sm">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                {project.startDate && (
                  <span>
                    เริ่ม:{" "}
                    {new Date(project.startDate).toLocaleDateString("th-TH", {
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                )}
                {project.endDate && (
                  <span>
                    สิ้นสุด:{" "}
                    {new Date(project.endDate).toLocaleDateString("th-TH", {
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                )}
              </CardContent>
            </Card>
          )}

          {/* Milestones */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MilestoneIcon className="h-5 w-5" />
                Milestones
              </CardTitle>
            </CardHeader>
            <CardContent>
              {project.milestones.length === 0 ? (
                <p className="text-sm text-muted-foreground">ยังไม่มี milestone</p>
              ) : (
                <div className="space-y-3">
                  {project.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="flex items-center gap-3"
                    >
                      {ms.completed ? (
                        <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground shrink-0" />
                      )}
                      <div className="flex-1">
                        <p
                          className={`text-sm font-medium ${ms.completed ? "line-through text-muted-foreground" : ""}`}
                        >
                          {ms.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          กำหนด:{" "}
                          {new Date(ms.dueDate).toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Task Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">สรุปงาน</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-center">
                {kanbanColumns.map((col) => {
                  const count = project.tasks.filter(
                    (t) => t.status === col.key
                  ).length;
                  return (
                    <div key={col.key}>
                      <p className="text-2xl font-bold">{count}</p>
                      <p className="text-xs text-muted-foreground">
                        {col.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== TAB: Kanban ========== */}
        <TabsContent value="kanban" className="space-y-4">
          {/* Desktop: 4 columns. Mobile: horizontal scroll */}
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
            {tasksByStatus.map((col) => (
              <div
                key={col.key}
                className={`rounded-lg border-t-4 ${col.color} bg-muted/30 p-3 min-w-[260px] snap-center lg:min-w-0`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(col.key)}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold">
                    {col.label}{" "}
                    <span className="text-muted-foreground font-normal">
                      ({col.tasks.length})
                    </span>
                  </h4>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => openNewTask(col.key)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-2 min-h-[100px]">
                  {col.tasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task.id)}
                      className="rounded-lg border bg-background p-3 cursor-grab active:cursor-grabbing hover:shadow-sm transition-shadow"
                      onClick={() => openEditTask(task)}
                    >
                      <div className="flex items-start gap-2">
                        <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-2">
                            {task.title}
                          </p>
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <Badge
                              className={`text-[10px] px-1.5 py-0 ${priorityColors[task.priority]}`}
                            >
                              {priorityLabels[task.priority]}
                            </Badge>
                            {task.assignee && (
                              <div className="flex items-center gap-1">
                                <Avatar className="h-5 w-5">
                                  <AvatarFallback className="text-[8px] bg-primary text-primary-foreground">
                                    {task.assignee.name.slice(0, 2)}
                                  </AvatarFallback>
                                </Avatar>
                                <span className="text-[10px] text-muted-foreground truncate max-w-[80px]">
                                  {task.assignee.name}
                                </span>
                              </div>
                            )}
                          </div>
                          {task.dueDate && (
                            <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(task.dueDate).toLocaleDateString("th-TH", {
                                day: "numeric",
                                month: "short",
                              })}
                            </p>
                          )}
                        </div>
                        {/* Quick move button for mobile */}
                        {task.status !== "done" && (
                          <button
                            className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground lg:hidden"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleQuickMove(task.id, task.status);
                            }}
                            title="ย้ายไปขั้นถัดไป"
                          >
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* ========== TAB: Submissions ========== */}
        <TabsContent value="submissions" className="space-y-4">
          <div className="flex justify-end">
            <Button
              className="bg-primary hover:bg-primary/90"
              onClick={() => setSubmissionDialogOpen(true)}
            >
              <FileUp className="mr-2 h-4 w-4" />
              ส่งผลงาน
            </Button>
          </div>

          {project.submissions.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-12">
                <FileUp className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">ยังไม่มีการส่งผลงาน</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {project.submissions.map((sub) => (
                <Card key={sub.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-sm">{sub.title}</p>
                          <Badge variant="outline" className="text-[10px]">
                            v{sub.version}
                          </Badge>
                        </div>
                        {sub.description && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {sub.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          <span>โดย {sub.submitter.name}</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(sub.createdAt).toLocaleDateString("th-TH", { day: "numeric", month: "short" })}
                          </span>
                        </div>
                      </div>
                      {sub.fileUrl && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="shrink-0"
                          onClick={() => window.open(sub.fileUrl!, "_blank")}
                        >
                          <Download className="mr-1 h-3 w-3" /> ดาวน์โหลด
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ========== TAB: Timeline ========== */}
        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Milestone Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {project.milestones.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  ยังไม่มี milestone
                </p>
              ) : (
                <div className="relative pl-6">
                  {/* Timeline line */}
                  <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-muted-foreground/20" />
                  <div className="space-y-6">
                    {project.milestones.map((ms) => (
                      <div key={ms.id} className="relative flex items-start gap-4">
                        <div
                          className={`absolute left-[-17px] top-1 h-4 w-4 rounded-full border-2 ${
                            ms.completed
                              ? "bg-primary border-primary"
                              : "bg-background border-muted-foreground/40"
                          }`}
                        />
                        <div className="flex-1">
                          <p
                            className={`text-sm font-medium ${
                              ms.completed ? "text-primary" : ""
                            }`}
                          >
                            {ms.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(ms.dueDate).toLocaleDateString("th-TH", {
                              month: "long",
                              day: "numeric",
                            })}
                          </p>
                          {ms.completed && (
                            <Badge className="mt-1 bg-primary/10 text-primary text-[10px]">
                              เสร็จสิ้น
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Task timeline by due date */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">งานที่มีกำหนดส่ง</CardTitle>
            </CardHeader>
            <CardContent>
              {project.tasks.filter((t) => t.dueDate).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  ไม่มีงานที่มีกำหนดส่ง
                </p>
              ) : (
                <div className="space-y-3">
                  {project.tasks
                    .filter((t) => t.dueDate)
                    .sort(
                      (a, b) =>
                        new Date(a.dueDate!).getTime() -
                        new Date(b.dueDate!).getTime()
                    )
                    .map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center gap-3 rounded-lg border p-3"
                      >
                        {task.status === "done" ? (
                          <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                        ) : (
                          <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {task.title}
                          </p>
                        </div>
                        <Badge
                          className={`text-[10px] ${priorityColors[task.priority]}`}
                        >
                          {priorityLabels[task.priority]}
                        </Badge>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {new Date(task.dueDate!).toLocaleDateString("th-TH", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== TAB: Members ========== */}
        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                สมาชิกโครงการ ({project.members.length} คน)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {project.members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center gap-3 rounded-lg border p-3"
                >
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {m.user?.name?.slice(0, 2) || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{m.user?.name || "Unknown"}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{userRoleLabels[m.user?.role || ""] || m.user?.role}</span>
                      <span>{m.user?.university?.shortName}</span>
                    </div>
                  </div>
                  <Badge
                    className={
                      m.role === "owner"
                        ? "bg-accent text-accent-foreground"
                        : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                    }
                  >
                    {memberRoleLabels[m.role] || m.role}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ========== Task Dialog ========== */}
      <Dialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingTask ? "แก้ไขงาน" : "สร้างงานใหม่"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>ชื่องาน</Label>
              <Input
                placeholder="ชื่องาน..."
                value={taskForm.title}
                onChange={(e) =>
                  setTaskForm((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>รายละเอียด</Label>
              <Textarea
                placeholder="รายละเอียด..."
                rows={3}
                value={taskForm.description}
                onChange={(e) =>
                  setTaskForm((f) => ({ ...f, description: e.target.value }))
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>สถานะ</Label>
                <Select
                  value={taskForm.status}
                  onValueChange={(v) =>
                    setTaskForm((f) => ({ ...f, status: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {kanbanColumns.map((col) => (
                      <SelectItem key={col.key} value={col.key}>
                        {col.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>ความสำคัญ</Label>
                <Select
                  value={taskForm.priority}
                  onValueChange={(v) =>
                    setTaskForm((f) => ({ ...f, priority: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(priorityLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>ผู้รับผิดชอบ</Label>
              <Select
                value={taskForm.assigneeId}
                onValueChange={(v) =>
                  setTaskForm((f) => ({ ...f, assigneeId: v }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="เลือกผู้รับผิดชอบ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">ไม่ระบุ</SelectItem>
                  {project.members.map((m) => (
                    <SelectItem key={m.userId} value={m.userId}>
                      {m.user?.name || m.userId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>วันกำหนดส่ง</Label>
              <Input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) =>
                  setTaskForm((f) => ({ ...f, dueDate: e.target.value }))
                }
              />
            </div>
            <Button
              className="w-full bg-primary hover:bg-primary/90"
              onClick={handleSaveTask}
              disabled={savingTask}
            >
              {savingTask
                ? "กำลังบันทึก..."
                : editingTask
                  ? "อัปเดตงาน"
                  : "สร้างงาน"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ========== Submission Dialog ========== */}
      <Dialog
        open={submissionDialogOpen}
        onOpenChange={setSubmissionDialogOpen}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ส่งผลงาน</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>หัวข้อ</Label>
              <Input
                placeholder="หัวข้อผลงาน..."
                value={submissionForm.title}
                onChange={(e) =>
                  setSubmissionForm((f) => ({ ...f, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>คำอธิบาย</Label>
              <Textarea
                placeholder="คำอธิบายผลงาน..."
                rows={3}
                value={submissionForm.description}
                onChange={(e) =>
                  setSubmissionForm((f) => ({
                    ...f,
                    description: e.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>ลิงก์ไฟล์</Label>
              <Input
                placeholder="https://drive.google.com/..."
                value={submissionForm.fileUrl}
                onChange={(e) =>
                  setSubmissionForm((f) => ({ ...f, fileUrl: e.target.value }))
                }
              />
            </div>
            <Button
              className="w-full bg-primary hover:bg-primary/90"
              onClick={handleSubmission}
              disabled={savingSubmission}
            >
              {savingSubmission ? "กำลังส่ง..." : "ส่งผลงาน"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
