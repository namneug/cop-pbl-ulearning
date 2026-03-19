"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  StickyNote,
  FileText,
  Pencil,
  Trash2,
  Send,
  Save,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Idea {
  id: string;
  content: string;
  color: string;
  category: string;
  author: { id: string; name: string };
  createdAt: string;
}

interface Proposal {
  id: string;
  title: string;
  problem: string;
  approach: string;
  targetGroup: string;
  expectedOutcome: string;
  resources: string;
  timeline: string;
  status: string;
  projectId: string | null;
  project: { id: string; name: string } | null;
  createdAt: string;
}

interface ProjectOption {
  id: string;
  name: string;
}

const colorMap: Record<string, string> = {
  yellow: "bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800",
  green: "bg-stone-50 dark:bg-stone-900/20 border-stone-200 dark:border-stone-800",
  blue: "bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800",
  pink: "bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800",
};

const colorOptions = [
  { value: "yellow", label: "เหลือง" },
  { value: "green", label: "เขียว" },
  { value: "blue", label: "ฟ้า" },
  { value: "pink", label: "ชมพู" },
];

const categoryOptions = [
  { value: "general", label: "ทั่วไป" },
  { value: "product", label: "ผลิตภัณฑ์" },
  { value: "process", label: "กระบวนการ" },
  { value: "service", label: "บริการ" },
  { value: "social", label: "สังคม" },
];

const categoryLabels: Record<string, string> = {
  general: "ทั่วไป",
  product: "ผลิตภัณฑ์",
  process: "กระบวนการ",
  service: "บริการ",
  social: "สังคม",
};

export default function InnovationLabPage() {
  const { data: session } = useSession();
  const { toast } = useToast();

  // Idea Board state
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [ideasLoading, setIdeasLoading] = useState(true);
  const [ideaDialogOpen, setIdeaDialogOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<Idea | null>(null);
  const [ideaForm, setIdeaForm] = useState({
    content: "",
    color: "yellow",
    category: "general",
  });
  const [filterCategory, setFilterCategory] = useState("all");

  // Proposal state
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [proposalsLoading, setProposalsLoading] = useState(true);
  const [proposalDialogOpen, setProposalDialogOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [proposalForm, setProposalForm] = useState({
    title: "",
    problem: "",
    approach: "",
    targetGroup: "",
    expectedOutcome: "",
    resources: "",
    timeline: "",
    projectId: "",
  });

  const fetchIdeas = useCallback(() => {
    fetch("/api/ideas")
      .then((r) => r.json())
      .then((data) => {
        setIdeas(Array.isArray(data) ? data : []);
        setIdeasLoading(false);
      })
      .catch(() => setIdeasLoading(false));
  }, []);

  const fetchProposals = useCallback(() => {
    fetch("/api/innovation-proposals")
      .then((r) => r.json())
      .then((data) => {
        setProposals(Array.isArray(data) ? data : []);
        setProposalsLoading(false);
      })
      .catch(() => setProposalsLoading(false));
  }, []);

  useEffect(() => {
    fetchIdeas();
    fetchProposals();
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
  }, [fetchIdeas, fetchProposals]);

  // Idea handlers
  const handleSaveIdea = async () => {
    if (!ideaForm.content.trim()) {
      toast({ title: "กรุณากรอกเนื้อหา", variant: "destructive" });
      return;
    }

    try {
      if (editingIdea) {
        const res = await fetch(`/api/ideas/${editingIdea.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ideaForm),
        });
        if (res.ok) {
          toast({ title: "แก้ไขไอเดียสำเร็จ" });
        }
      } else {
        const res = await fetch("/api/ideas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ideaForm),
        });
        if (res.ok) {
          toast({ title: "สร้างไอเดียสำเร็จ" });
        }
      }
      setIdeaForm({ content: "", color: "yellow", category: "general" });
      setEditingIdea(null);
      setIdeaDialogOpen(false);
      fetchIdeas();
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
  };

  const handleDeleteIdea = async (id: string) => {
    try {
      await fetch(`/api/ideas/${id}`, { method: "DELETE" });
      toast({ title: "ลบไอเดียสำเร็จ" });
      fetchIdeas();
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
  };

  const openEditIdea = (idea: Idea) => {
    setEditingIdea(idea);
    setIdeaForm({
      content: idea.content,
      color: idea.color,
      category: idea.category,
    });
    setIdeaDialogOpen(true);
  };

  // Proposal handlers
  const handleSaveProposal = async (status: "draft" | "submitted") => {
    if (!proposalForm.title.trim()) {
      toast({ title: "กรุณากรอกชื่อนวัตกรรม", variant: "destructive" });
      return;
    }

    try {
      const res = await fetch("/api/innovation-proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...proposalForm, status }),
      });
      if (res.ok) {
        toast({
          title:
            status === "draft"
              ? "บันทึกร่างสำเร็จ"
              : "ส่งข้อเสนอสำเร็จ",
        });
        setProposalForm({
          title: "",
          problem: "",
          approach: "",
          targetGroup: "",
          expectedOutcome: "",
          resources: "",
          timeline: "",
          projectId: "",
        });
        setProposalDialogOpen(false);
        fetchProposals();
      }
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
  };

  const handleDeleteProposal = async (id: string) => {
    try {
      await fetch(`/api/innovation-proposals/${id}`, { method: "DELETE" });
      toast({ title: "ลบข้อเสนอสำเร็จ" });
      fetchProposals();
    } catch {
      toast({ title: "เกิดข้อผิดพลาด", variant: "destructive" });
    }
  };

  const filteredIdeas =
    filterCategory === "all"
      ? ideas
      : ideas.filter((i) => i.category === filterCategory);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Innovation Lab</h2>
        <p className="text-sm text-muted-foreground">
          ห้องปฏิบัติการนวัตกรรม — ระดมไอเดีย & เขียนข้อเสนอ
        </p>
      </div>

      <Tabs defaultValue="ideas" className="space-y-4">
        <TabsList>
          <TabsTrigger value="ideas" className="gap-2">
            <StickyNote className="h-4 w-4" />
            Idea Board
          </TabsTrigger>
          <TabsTrigger value="proposals" className="gap-2">
            <FileText className="h-4 w-4" />
            ข้อเสนอนวัตกรรม
          </TabsTrigger>
        </TabsList>

        {/* ===== IDEA BOARD ===== */}
        <TabsContent value="ideas" className="space-y-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="หมวดหมู่" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">ทั้งหมด</SelectItem>
                {categoryOptions.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Dialog
              open={ideaDialogOpen}
              onOpenChange={(open) => {
                setIdeaDialogOpen(open);
                if (!open) {
                  setEditingIdea(null);
                  setIdeaForm({
                    content: "",
                    color: "yellow",
                    category: "general",
                  });
                }
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="mr-2 h-4 w-4" />
                  สร้างไอเดีย
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {editingIdea ? "แก้ไขไอเดีย" : "สร้างไอเดียใหม่"}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label>เนื้อหา</Label>
                    <Textarea
                      placeholder="เขียนไอเดียของคุณ..."
                      rows={3}
                      value={ideaForm.content}
                      onChange={(e) =>
                        setIdeaForm((f) => ({ ...f, content: e.target.value }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>สี</Label>
                      <Select
                        value={ideaForm.color}
                        onValueChange={(v) =>
                          setIdeaForm((f) => ({ ...f, color: v }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {colorOptions.map((c) => (
                            <SelectItem key={c.value} value={c.value}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>หมวดหมู่</Label>
                      <Select
                        value={ideaForm.category}
                        onValueChange={(v) =>
                          setIdeaForm((f) => ({ ...f, category: v }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categoryOptions.map((c) => (
                            <SelectItem key={c.value} value={c.value}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button
                    className="w-full bg-primary hover:bg-primary/90"
                    onClick={handleSaveIdea}
                  >
                    {editingIdea ? "บันทึก" : "สร้างไอเดีย"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {ideasLoading ? (
            <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
          ) : filteredIdeas.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-16">
                <div className="rounded-full bg-muted p-6">
                  <StickyNote className="h-12 w-12 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">ยังไม่มีไอเดีย</h3>
                <p className="max-w-sm text-center text-sm text-muted-foreground">
                  เริ่มระดมไอเดียกัน! กดปุ่ม &ldquo;สร้างไอเดีย&rdquo;
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filteredIdeas.map((idea) => (
                <div
                  key={idea.id}
                  className={`rounded-lg border-2 p-4 shadow-sm transition-shadow hover:shadow-md ${colorMap[idea.color] || colorMap.yellow}`}
                >
                  <p className="text-sm whitespace-pre-wrap mb-3">
                    {idea.content}
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <Badge variant="outline" className="text-[10px]">
                        {categoryLabels[idea.category] || idea.category}
                      </Badge>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {idea.author.name}
                      </p>
                    </div>
                    {session?.user?.id === idea.author.id && (
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEditIdea(idea)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-red-500 hover:text-red-700"
                          onClick={() => handleDeleteIdea(idea.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ===== PROPOSALS ===== */}
        <TabsContent value="proposals" className="space-y-4">
          <div className="flex justify-end">
            <Dialog
              open={proposalDialogOpen}
              onOpenChange={setProposalDialogOpen}
            >
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="mr-2 h-4 w-4" />
                  เขียนข้อเสนอ
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>เขียนข้อเสนอนวัตกรรม</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label>1. ชื่อนวัตกรรม *</Label>
                    <Input
                      placeholder="ชื่อนวัตกรรม..."
                      value={proposalForm.title}
                      onChange={(e) =>
                        setProposalForm((f) => ({
                          ...f,
                          title: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>2. ปัญหาที่ต้องการแก้ไข</Label>
                    <Textarea
                      placeholder="อธิบายปัญหาที่นวัตกรรมนี้จะแก้ไข..."
                      rows={3}
                      value={proposalForm.problem}
                      onChange={(e) =>
                        setProposalForm((f) => ({
                          ...f,
                          problem: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>3. แนวคิดและวิธีการ</Label>
                    <Textarea
                      placeholder="อธิบายแนวคิดและวิธีการพัฒนานวัตกรรม..."
                      rows={3}
                      value={proposalForm.approach}
                      onChange={(e) =>
                        setProposalForm((f) => ({
                          ...f,
                          approach: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>4. กลุ่มเป้าหมาย</Label>
                    <Textarea
                      placeholder="ระบุกลุ่มเป้าหมายของนวัตกรรม..."
                      rows={2}
                      value={proposalForm.targetGroup}
                      onChange={(e) =>
                        setProposalForm((f) => ({
                          ...f,
                          targetGroup: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>5. ผลลัพธ์ที่คาดหวัง</Label>
                    <Textarea
                      placeholder="อธิบายผลลัพธ์ที่คาดหวัง..."
                      rows={2}
                      value={proposalForm.expectedOutcome}
                      onChange={(e) =>
                        setProposalForm((f) => ({
                          ...f,
                          expectedOutcome: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>6. ทรัพยากรที่ต้องการ</Label>
                    <Textarea
                      placeholder="ระบุทรัพยากรที่ต้องใช้..."
                      rows={2}
                      value={proposalForm.resources}
                      onChange={(e) =>
                        setProposalForm((f) => ({
                          ...f,
                          resources: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>7. Timeline การพัฒนา</Label>
                    <Textarea
                      placeholder="ระบุแผนการพัฒนาและระยะเวลา..."
                      rows={2}
                      value={proposalForm.timeline}
                      onChange={(e) =>
                        setProposalForm((f) => ({
                          ...f,
                          timeline: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>เชื่อมกับโครงการ (ไม่บังคับ)</Label>
                    <Select
                      value={proposalForm.projectId}
                      onValueChange={(v) =>
                        setProposalForm((f) => ({
                          ...f,
                          projectId: v === "none" ? "" : v,
                        }))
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
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleSaveProposal("draft")}
                    >
                      <Save className="mr-2 h-4 w-4" />
                      บันทึกร่าง
                    </Button>
                    <Button
                      className="flex-1 bg-primary hover:bg-primary/90"
                      onClick={() => handleSaveProposal("submitted")}
                    >
                      <Send className="mr-2 h-4 w-4" />
                      ส่งข้อเสนอ
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {proposalsLoading ? (
            <p className="text-sm text-muted-foreground">กำลังโหลด...</p>
          ) : proposals.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-4 py-16">
                <div className="rounded-full bg-muted p-6">
                  <FileText className="h-12 w-12 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">ยังไม่มีข้อเสนอ</h3>
                <p className="max-w-sm text-center text-sm text-muted-foreground">
                  เริ่มเขียนข้อเสนอนวัตกรรม
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
              {proposals.map((p) => (
                <Card key={p.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base line-clamp-1">
                        {p.title}
                      </CardTitle>
                      <Badge
                        className={
                          p.status === "submitted"
                            ? "bg-primary/10 text-primary"
                            : "bg-secondary text-secondary-foreground"
                        }
                      >
                        {p.status === "submitted" ? "ส่งแล้ว" : "ร่าง"}
                      </Badge>
                    </div>
                    {p.project && (
                      <CardDescription>
                        โครงการ: {p.project.name}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    {p.problem && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                        <span className="font-medium">ปัญหา:</span> {p.problem}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(p.createdAt).toLocaleDateString("th-TH", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-red-500 hover:text-red-700"
                        onClick={() => handleDeleteProposal(p.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
