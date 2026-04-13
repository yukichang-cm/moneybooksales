import { createClient } from "@/lib/supabase/server";
import { AuthorsClient } from "./authors-client";

export default async function AuthorsPage() {
  const supabase = await createClient();

  const { data: profile } = await supabase.auth.getUser().then(async ({ data: { user } }) => {
    if (!user) return { data: null };
    return supabase.from("profiles").select("role").eq("id", user.id).single();
  });

  const { data: authors } = await supabase
    .from("authors")
    .select("author_id, name, author_type, primary_platform, yt_subscribers, ig_followers, fb_followers, previous_book_count, authority_score, notes, snapshot_date")
    .eq("is_deleted", false)
    .order("name");

  return (
    <AuthorsClient
      authors={authors || []}
      userRole={profile?.role || "pending"}
    />
  );
}
