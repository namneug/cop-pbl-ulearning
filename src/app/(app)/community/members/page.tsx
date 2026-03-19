"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageSquare, Search, Users } from "lucide-react";

interface Member {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  universityName: string;
  universityShortName: string;
  postCount: number;
}

const roleLabels: Record<string, string> = {
  student: "นักศึกษา",
  instructor: "อาจารย์",
  expert: "ผู้เชี่ยวชาญ",
  admin: "ผู้ดูแลระบบ",
};

const roleColors: Record<string, string> = {
  student: "bg-secondary text-secondary-foreground",
  instructor: "bg-primary/10 text-primary",
  expert: "bg-primary/10 text-primary",
  admin: "bg-destructive/10 text-destructive",
};

const universities = [
  { value: "", label: "ทั้งหมด" },
  { value: "KKU", label: "KKU" },
  { value: "NPU", label: "NPU" },
  { value: "CPRU", label: "CPRU" },
  { value: "RMU", label: "RMU" },
  { value: "KSU", label: "KSU" },
  { value: "SNRU", label: "SNRU" },
];

export default function MembersPage() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUni, setSelectedUni] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedUni) params.set("university", selectedUni);
    if (searchQuery) params.set("search", searchQuery);

    fetch(`/api/members?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setMembers(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedUni, searchQuery]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">สมาชิกชุมชน</h2>
        <p className="text-sm text-muted-foreground">
          รายชื่อสมาชิกทั้งหมดในชุมชน CoP-PBL
        </p>
      </div>

      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="ค้นหาสมาชิก..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <Tabs value={selectedUni} onValueChange={setSelectedUni}>
          <TabsList className="flex-wrap h-auto gap-1">
            {universities.map((uni) => (
              <TabsTrigger key={uni.value} value={uni.value} className="text-xs">
                {uni.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {loading ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-12">
            <Users className="h-12 w-12 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground">กำลังโหลด...</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            พบสมาชิก {members.length} คน
          </p>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <Card
                key={member.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => router.push(`/community/members/${member.id}`)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {member.name.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{member.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {member.universityName}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={`text-[10px] px-1.5 py-0 ${roleColors[member.role]}`}>
                        {roleLabels[member.role] || member.role}
                      </Badge>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MessageSquare className="h-3 w-3" /> {member.postCount}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
