"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GraduationCap, Loader2 } from "lucide-react";

const universities = [
  { short: "KKU", name: "ม.ขอนแก่น" },
  { short: "NPU", name: "ม.นครพนม" },
  { short: "CPRU", name: "มรภ.ชัยภูมิ" },
  { short: "RMU", name: "มรภ.มหาสารคาม" },
  { short: "KSU", name: "ม.กาฬสินธุ์" },
  { short: "SNRU", name: "มรภ.สกลนคร" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-3xl font-bold text-primary">CoP-PBL</h1>
            <p className="text-sm font-medium text-muted-foreground">u-Learning Platform</p>
          </div>
        </div>
        <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
          สภาพแวดล้อมเทคโนโลยีการเรียนรู้แบบทุกที่ทุกเวลา
        </p>
      </div>

      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">เข้าสู่ระบบ</CardTitle>
          <CardDescription className="text-center">
            กรอกอีเมลและรหัสผ่านเพื่อเข้าใช้งาน
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-center text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                อีเมล
              </label>
              <Input
                id="email"
                type="email"
                placeholder="email@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                รหัสผ่าน
              </label>
              <Input
                id="password"
                type="password"
                placeholder="กรอกรหัสผ่าน"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-4">
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  กำลังเข้าสู่ระบบ...
                </>
              ) : (
                "เข้าสู่ระบบ"
              )}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              ยังไม่มีบัญชี?{" "}
              <Link href="/register" className="font-medium text-primary hover:underline">
                สมัครสมาชิก
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>

      {/* University logos */}
      <div className="mt-8 flex flex-col items-center gap-3">
        <p className="text-xs text-muted-foreground">มหาวิทยาลัยที่เข้าร่วม</p>
        <div className="flex flex-wrap justify-center gap-3">
          {universities.map((uni) => (
            <div
              key={uni.short}
              className="flex h-10 items-center rounded-full border bg-background px-4 text-xs font-medium text-muted-foreground"
            >
              {uni.short}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 max-w-lg text-center">
        <p className="text-[10px] text-muted-foreground">
          การพัฒนาความสามารถด้านการสร้างนวัตกรรมสำหรับนักศึกษาระดับอุดมศึกษา
          ตามหลักชุมชนนักปฏิบัติและการเรียนรู้โดยใช้โครงการเป็นฐาน
          ในสภาพแวดล้อมเทคโนโลยีการเรียนรู้แบบทุกที่ทุกเวลา
        </p>
        <p className="mt-1 text-[10px] text-muted-foreground">
          อ.ปิยะนันท์ ปลื้มโชค สาขาวิชานวัตกรรมและคอมพิวเตอร์ศึกษา
          มหาวิทยาลัยราชภัฏสกลนคร
        </p>
      </div>
    </div>
  );
}
