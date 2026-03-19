"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
      />

      <div
        className={cn(
          "flex min-h-screen flex-col transition-all duration-300",
          sidebarCollapsed ? "md:ml-16" : "md:ml-64"
        )}
      >
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 p-4 md:p-6">{children}</main>

        <footer className="border-t px-4 py-6 text-center md:px-6">
          <p className="text-xs text-muted-foreground">
            การพัฒนาความสามารถด้านการสร้างนวัตกรรมสำหรับนักศึกษาระดับอุดมศึกษา
            ตามหลักชุมชนนักปฏิบัติและการเรียนรู้โดยใช้โครงการเป็นฐาน
            ในสภาพแวดล้อมเทคโนโลยีการเรียนรู้แบบทุกที่ทุกเวลา
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            อ.ปิยะนันท์ ปลื้มโชค สาขาวิชานวัตกรรมและคอมพิวเตอร์ศึกษา
            มหาวิทยาลัยราชภัฏสกลนคร
          </p>
        </footer>
      </div>
    </div>
  );
}
