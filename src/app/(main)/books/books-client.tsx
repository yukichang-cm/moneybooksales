"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { canEditBooks } from "@/lib/auth";
import type { UserRole } from "@/lib/auth";

interface Book {
  book_id: number;
  product_id: string | null;
  title: string;
  category: string;
  subcategory: string | null;
  price_ntd: number | null;
  page_count: number | null;
  format: string;
  publish_date: string | null;
  first_print_run: number | null;
  author_type_at_publish: string | null;
  is_sequel: boolean;
  nth_book: number;
  notes: string | null;
  author_id: number;
  authors: { name: string; author_type: string }[] | { name: string; author_type: string } | null;
}

export function BooksClient({ books, userRole }: { books: Book[]; userRole: string }) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortField, setSortField] = useState<"publish_date" | "title" | "first_print_run">("publish_date");
  const [sortAsc, setSortAsc] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const categories = [...new Set(books.map((b) => b.category))].sort();

  const filtered = books
    .filter((b) => {
      const matchSearch =
        b.title.toLowerCase().includes(search.toLowerCase()) ||
        (Array.isArray(b.authors) ? b.authors[0]?.name || "" : b.authors?.name || "").toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === "all" || b.category === categoryFilter;
      return matchSearch && matchCat;
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortField === "publish_date") {
        cmp = (a.publish_date || "").localeCompare(b.publish_date || "");
      } else if (sortField === "title") {
        cmp = a.title.localeCompare(b.title);
      } else if (sortField === "first_print_run") {
        cmp = (a.first_print_run || 0) - (b.first_print_run || 0);
      }
      return sortAsc ? cmp : -cmp;
    });

  function toggleSort(field: typeof sortField) {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  }

  async function handleDelete(bookId: number, title: string) {
    if (!confirm(`確定要刪除「${title}」嗎？`)) return;
    const { error } = await supabase
      .from("books")
      .update({ is_deleted: true })
      .eq("book_id", bookId);
    if (error) alert("刪除失敗：" + error.message);
    else router.refresh();
  }

  const SortIcon = ({ field }: { field: typeof sortField }) => {
    if (sortField !== field) return <span className="text-muted-foreground/40 ml-1">↕</span>;
    return <span className="ml-1">{sortAsc ? "↑" : "↓"}</span>;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">書籍管理</h1>
        <span className="text-sm text-muted-foreground">{filtered.length} / {books.length} 本書</span>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="搜尋書名或作者..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm flex-1 max-w-sm"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm"
        >
          <option value="all">全部類別</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th
                  className="text-left py-3 px-4 cursor-pointer select-none"
                  onClick={() => toggleSort("title")}
                >
                  書名 <SortIcon field="title" />
                </th>
                <th className="text-left py-3 px-4">作者</th>
                <th className="text-left py-3 px-4">類別</th>
                <th className="text-right py-3 px-4">定價</th>
                <th
                  className="text-right py-3 px-4 cursor-pointer select-none"
                  onClick={() => toggleSort("first_print_run")}
                >
                  首刷 <SortIcon field="first_print_run" />
                </th>
                <th
                  className="text-left py-3 px-4 cursor-pointer select-none"
                  onClick={() => toggleSort("publish_date")}
                >
                  出版日 <SortIcon field="publish_date" />
                </th>
                <th className="text-center py-3 px-4">格式</th>
                {canEditBooks(userRole as UserRole) && (
                  <th className="text-center py-3 px-4">操作</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((book) => (
                <tr key={book.book_id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="py-3 px-4">
                    <div className="max-w-xs">
                      <p className="font-medium text-foreground truncate">{book.title}</p>
                      {book.is_sequel && (
                        <span className="text-xs text-muted-foreground">第 {book.nth_book} 本</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-foreground">
                      {Array.isArray(book.authors) ? book.authors[0]?.name : book.authors?.name || "—"}
                    </span>
                    {book.author_type_at_publish && (
                      <span className="ml-1 text-xs text-muted-foreground">({book.author_type_at_publish})</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{book.subcategory || book.category}</td>
                  <td className="py-3 px-4 text-right font-mono">
                    {book.price_ntd ? `$${book.price_ntd}` : "—"}
                  </td>
                  <td className="py-3 px-4 text-right font-mono">
                    {book.first_print_run?.toLocaleString() || "—"}
                  </td>
                  <td className="py-3 px-4 text-muted-foreground">{book.publish_date || "—"}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      book.format === "set" ? "bg-purple-100 text-purple-800" : "bg-blue-100 text-blue-800"
                    }`}>
                      {book.format === "set" ? "套書" : "單本"}
                    </span>
                  </td>
                  {canEditBooks(userRole as UserRole) && (
                    <td className="py-3 px-4 text-center">
                      {userRole === "admin" && (
                        <button
                          onClick={() => handleDelete(book.book_id, book.title)}
                          className="text-xs text-destructive hover:underline"
                        >
                          刪除
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-12">沒有符合條件的書籍。</p>
      )}
    </div>
  );
}
