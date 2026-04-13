"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type UserRole, canManageUsers, canRunPrediction } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: string;
  show: (role: UserRole) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "儀表板", href: "/dashboard", icon: "📊", show: () => true },
  { label: "預測工具", href: "/predictor", icon: "🔮", show: (r) => canRunPrediction(r) || r === "manager" || r === "marketing" },
  { label: "作者管理", href: "/authors", icon: "👤", show: () => true },
  { label: "書籍管理", href: "/books", icon: "📚", show: () => true },
  { label: "帳號管理", href: "/admin/users", icon: "⚙️", show: (r) => canManageUsers(r) },
];

interface SidebarProps {
  userRole: UserRole;
  displayName: string;
}

export function Sidebar({ userRole, displayName }: SidebarProps) {
  const pathname = usePathname();

  const roleBadgeColor: Record<string, string> = {
    admin: "bg-destructive text-white",
    manager: "bg-chart-5 text-white",
    editor: "bg-primary text-white",
    marketing: "bg-chart-4 text-white",
  };

  return (
    <aside className="w-60 h-screen bg-sidebar text-sidebar-foreground flex flex-col fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-sidebar-primary">GEM</h1>
        <p className="text-xs text-sidebar-foreground/60 mt-1">圖書銷量預測平台</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4">
        {NAV_ITEMS.filter((item) => item.show(userRole)).map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-6 py-3 text-sm transition-colors ${
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-sidebar-border">
        <p className="text-sm font-medium truncate">{displayName}</p>
        <span className={`inline-block text-xs px-2 py-0.5 rounded mt-1 ${roleBadgeColor[userRole] || "bg-muted text-muted-foreground"}`}>
          {userRole}
        </span>
      </div>
    </aside>
  );
}
