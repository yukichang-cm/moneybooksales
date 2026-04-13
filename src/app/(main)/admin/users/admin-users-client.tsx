"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface UserProfile {
  id: string;
  display_name: string | null;
  email: string | null;
  role: string;
  department: string | null;
  approved_at: string | null;
  approved_by: string | null;
  last_login_at: string | null;
  created_at: string;
}

const ROLE_OPTIONS = [
  { value: "admin", label: "管理員" },
  { value: "manager", label: "主管" },
  { value: "editor", label: "編輯" },
  { value: "marketing", label: "行銷" },
  { value: "pending", label: "待審核" },
  { value: "suspended", label: "停用" },
];

const ROLE_COLORS: Record<string, string> = {
  admin: "bg-red-100 text-red-800",
  manager: "bg-purple-100 text-purple-800",
  editor: "bg-blue-100 text-blue-800",
  marketing: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  suspended: "bg-gray-100 text-gray-500",
};

export function AdminUsersClient({
  users,
  currentUserId,
}: {
  users: UserProfile[];
  currentUserId: string;
}) {
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();

  async function handleRoleChange(userId: string, newRole: string) {
    if (userId === currentUserId && newRole !== "admin") {
      if (!confirm("你即將移除自己的管理員權限，確定嗎？")) return;
    }
    setLoading(userId);
    const updates: Record<string, unknown> = { role: newRole };
    if (newRole !== "pending" && newRole !== "suspended") {
      updates.approved_at = new Date().toISOString();
      updates.approved_by = currentUserId;
    }
    const { error } = await supabase.from("profiles").update(updates).eq("id", userId);
    setLoading(null);
    if (error) {
      alert("更新失敗：" + error.message);
    } else {
      router.refresh();
    }
  }

  async function handleApprove(userId: string) {
    await handleRoleChange(userId, "editor");
  }

  const pendingUsers = users.filter((u) => u.role === "pending");
  const activeUsers = users.filter((u) => u.role !== "pending");

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">帳號管理</h1>

      {/* Pending Approvals */}
      {pendingUsers.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            待審核
            <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded-full">
              {pendingUsers.length}
            </span>
          </h2>
          <div className="bg-card rounded-lg border border-yellow-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-yellow-50 border-b border-yellow-200">
                  <th className="text-left py-3 px-4">姓名</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-left py-3 px-4">部門</th>
                  <th className="text-left py-3 px-4">註冊時間</th>
                  <th className="text-center py-3 px-4">操作</th>
                </tr>
              </thead>
              <tbody>
                {pendingUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border/50">
                    <td className="py-3 px-4 font-medium">{user.display_name || "—"}</td>
                    <td className="py-3 px-4 text-muted-foreground">{user.email || "—"}</td>
                    <td className="py-3 px-4">{user.department || "—"}</td>
                    <td className="py-3 px-4 text-muted-foreground text-xs">
                      {new Date(user.created_at).toLocaleDateString("zh-TW")}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleApprove(user.id)}
                          disabled={loading === user.id}
                          className="px-3 py-1 bg-primary text-white rounded text-xs hover:bg-primary/90 disabled:opacity-50"
                        >
                          {loading === user.id ? "..." : "核准"}
                        </button>
                        <button
                          onClick={() => handleRoleChange(user.id, "suspended")}
                          disabled={loading === user.id}
                          className="px-3 py-1 bg-destructive text-white rounded text-xs hover:bg-destructive/90 disabled:opacity-50"
                        >
                          駁回
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Active Users */}
      <h2 className="text-lg font-semibold text-foreground mb-3">所有帳號</h2>
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="text-left py-3 px-4">姓名</th>
                <th className="text-left py-3 px-4">Email</th>
                <th className="text-left py-3 px-4">部門</th>
                <th className="text-center py-3 px-4">角色</th>
                <th className="text-left py-3 px-4">核准時間</th>
                <th className="text-left py-3 px-4">最後登入</th>
              </tr>
            </thead>
            <tbody>
              {activeUsers.map((user) => (
                <tr
                  key={user.id}
                  className={`border-b border-border/50 ${user.role === "suspended" ? "opacity-50" : ""}`}
                >
                  <td className="py-3 px-4 font-medium">
                    {user.display_name || "—"}
                    {user.id === currentUserId && (
                      <span className="ml-1 text-xs text-primary">(你)</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{user.email || "—"}</td>
                  <td className="py-3 px-4">{user.department || "—"}</td>
                  <td className="py-3 px-4 text-center">
                    <select
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      disabled={loading === user.id}
                      className={`px-2 py-1 rounded text-xs border-0 cursor-pointer ${ROLE_COLORS[user.role] || "bg-gray-100"}`}
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">
                    {user.approved_at ? new Date(user.approved_at).toLocaleDateString("zh-TW") : "—"}
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">
                    {user.last_login_at ? new Date(user.last_login_at).toLocaleDateString("zh-TW") : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
