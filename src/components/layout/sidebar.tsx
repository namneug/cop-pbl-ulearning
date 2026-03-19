"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Lightbulb,
  ClipboardCheck,
  BookOpen,
  UserCircle,
  Bell,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { label: "แดชบอร์ด", href: "/dashboard", icon: LayoutDashboard },
  { label: "ชุมชน", href: "/community", icon: Users },
  { label: "โครงการ", href: "/projects", icon: FolderKanban },
  { label: "นวัตกรรม", href: "/innovations", icon: Lightbulb },
  { label: "ประเมินผล", href: "/assessments", icon: ClipboardCheck },
  { label: "ทรัพยากร", href: "/resources", icon: BookOpen },
  { label: "แจ้งเตือน", href: "/notifications", icon: Bell },
  { label: "โปรไฟล์", href: "/profile", icon: UserCircle },
];

interface SidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}

function SidebarLogo({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-2 px-4 py-6">
      <GraduationCap className="h-8 w-8 shrink-0 text-primary" />
      {!collapsed && (
        <div className="flex flex-col">
          <span className="text-lg font-bold text-primary">CoP-PBL</span>
          <span className="text-xs text-muted-foreground">u-Learning</span>
        </div>
      )}
    </div>
  );
}

function NavLinks({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1 px-3">
      {navItems.map((item) => {
        const isActive = pathname.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
            title={collapsed ? item.label : undefined}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar({
  open,
  onOpenChange,
  collapsed,
  onCollapsedChange,
}: SidebarProps) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-30 hidden flex-col border-r bg-background transition-all duration-300 md:flex",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarLogo collapsed={collapsed} />
        <div className="flex-1 overflow-y-auto">
          <NavLinks collapsed={collapsed} />
        </div>
        <div className="border-t p-3">
          <Button
            variant="ghost"
            size="icon"
            className="w-full"
            onClick={() => onCollapsedChange(!collapsed)}
            aria-label={collapsed ? "ขยายเมนู" : "ย่อเมนู"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar (Sheet) */}
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="w-64 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>เมนูนำทาง</SheetTitle>
          </SheetHeader>
          <SidebarLogo collapsed={false} />
          <div className="flex-1 overflow-y-auto">
            <NavLinks collapsed={false} onNavigate={() => onOpenChange(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
