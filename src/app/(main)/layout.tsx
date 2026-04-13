import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/sidebar";
import { UserNav } from "@/components/user-nav";
import type { UserRole } from "@/lib/auth";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, role, department")
    .eq("id", user.id)
    .single();

  const role = (profile?.role || "pending") as UserRole;
  const displayName = profile?.display_name || user.email || "User";

  // Block pending/suspended users
  if (role === "pending" || role === "suspended") {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar userRole={role} displayName={displayName} />
      <div className="ml-60">
        {/* Top bar */}
        <header className="h-16 border-b border-border flex items-center justify-end px-6 bg-card">
          <UserNav displayName={displayName} email={user.email || ""} />
        </header>
        {/* Page content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
