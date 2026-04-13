import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { AdminUsersClient } from "./admin-users-client";

export default async function AdminUsersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: myProfile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (myProfile?.role !== "admin") {
    redirect("/dashboard");
  }

  const { data: users } = await supabase
    .from("profiles")
    .select("id, display_name, email, role, department, approved_at, approved_by, last_login_at, created_at")
    .order("created_at", { ascending: false });

  return <AdminUsersClient users={users || []} currentUserId={user.id} />;
}
