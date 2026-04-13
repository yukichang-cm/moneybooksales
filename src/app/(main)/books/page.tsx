import { createClient } from "@/lib/supabase/server";
import { BooksClient } from "./books-client";

export default async function BooksPage() {
  const supabase = await createClient();

  const { data: profile } = await supabase.auth.getUser().then(async ({ data: { user } }) => {
    if (!user) return { data: null };
    return supabase.from("profiles").select("role").eq("id", user.id).single();
  });

  const { data: books } = await supabase
    .from("books")
    .select(`
      book_id,
      product_id,
      title,
      category,
      subcategory,
      price_ntd,
      page_count,
      format,
      publish_date,
      first_print_run,
      author_type_at_publish,
      is_sequel,
      nth_book,
      notes,
      author_id,
      authors ( name, author_type )
    `)
    .eq("is_deleted", false)
    .order("publish_date", { ascending: false });

  return (
    <BooksClient
      books={books || []}
      userRole={profile?.role || "pending"}
    />
  );
}
