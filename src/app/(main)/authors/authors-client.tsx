"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { canEditAuthors } from "@/lib/auth";
import type { UserRole } from "@/lib/auth";

interface Author {
  author_id: number;
  name: string;
  author_type: string;
  primary_platform: string | null;
  yt_subscribers: number;
  ig_followers: number;
  fb_followers: number;
  previous_book_count: number;
  authority_score: number;
  notes: string | null;
  snapshot_date: string | null;
}

const TYPE_LABELS: Record<string, string> = {
  KOL: "KOL",
  KOP: "KOP (專業講師)",
  KOC: "KOC (素人作家)",
  celebrity: "名人",
  traditional: "傳統作者",
};

const TYPE_COLORS: Record<string, string> = {
  KOL: "bg-yellow-100 text-yellow-800",
  KOP: "bg-blue-100 text-blue-800",
  KOC: "bg-green-100 text-green-800",
  celebrity: "bg-purple-100 text-purple-800",
  traditional: "bg-gray-100 text-gray-800",
};

export function AuthorsClient({ authors, userRole }: { authors: Author[]; userRole: string }) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Author>>({});
  const router = useRouter();
  const supabase = createClient();

  const filtered = authors.filter((a) => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || a.author_type === typeFilter;
    return matchSearch && matchType;
  });

  const totalFollowers = (a: Author) => a.yt_subscribers + a.ig_followers + a.fb_followers;

  async function handleSave(authorId: number) {
    const { error } = await supabase
      .from("authors")
      .update(editForm)
      .eq("author_id", authorId);

    if (error) {
      alert("儲存失敗：" + error.message);
    } else {
      setEditingId(null);
      setEditForm({});
      router.refresh();
    }
  }

  async function handleDelete(authorId: number, name: string) {
    if (!confirm(`確定要刪除作者「${name}」嗎？`)) return;
    const { error } = await supabase
      .from("authors")
      .update({ is_deleted: true })
      .eq("author_id", authorId);

    if (error) {
      alert("刪除失敗：" + error.message);
    } else {
      router.refresh();
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">作者管理</h1>
        <span className="text-sm text-muted-foreground">{filtered.length} / {authors.length} 位作者</span>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="搜尋作者名稱..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm flex-1 max-w-xs"
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-3 py-2 border border-border rounded-md bg-background text-foreground text-sm"
        >
          <option value="all">全部類型</option>
          <option value="KOL">KOL</option>
          <option value="KOP">KOP</option>
          <option value="KOC">KOC</option>
          <option value="celebrity">名人</option>
          <option value="traditional">傳統作者</option>
        </select>
      </div>

      {/* Author Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((author) => (
          <div
            key={author.author_id}
            className="bg-card rounded-lg border border-border p-5 hover:border-primary/50 transition-colors"
          >
            {editingId === author.author_id ? (
              /* Edit mode */
              <div className="space-y-3">
                <input
                  className="w-full px-2 py-1 border border-border rounded text-sm bg-background"
                  defaultValue={author.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                />
                <select
                  className="w-full px-2 py-1 border border-border rounded text-sm bg-background"
                  defaultValue={author.author_type}
                  onChange={(e) => setEditForm((f) => ({ ...f, author_type: e.target.value }))}
                >
                  {Object.entries(TYPE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-xs text-muted-foreground">YT</label>
                    <input
                      type="number"
                      className="w-full px-2 py-1 border border-border rounded text-sm bg-background"
                      defaultValue={author.yt_subscribers}
                      onChange={(e) => setEditForm((f) => ({ ...f, yt_subscribers: Number(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">IG</label>
                    <input
                      type="number"
                      className="w-full px-2 py-1 border border-border rounded text-sm bg-background"
                      defaultValue={author.ig_followers}
                      onChange={(e) => setEditForm((f) => ({ ...f, ig_followers: Number(e.target.value) }))}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">FB</label>
                    <input
                      type="number"
                      className="w-full px-2 py-1 border border-border rounded text-sm bg-background"
                      defaultValue={author.fb_followers}
                      onChange={(e) => setEditForm((f) => ({ ...f, fb_followers: Number(e.target.value) }))}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleSave(author.author_id)}
                    className="px-3 py-1 bg-primary text-white rounded text-sm"
                  >
                    儲存
                  </button>
                  <button
                    onClick={() => { setEditingId(null); setEditForm({}); }}
                    className="px-3 py-1 bg-muted text-muted-foreground rounded text-sm"
                  >
                    取消
                  </button>
                </div>
              </div>
            ) : (
              /* View mode */
              <>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-foreground">{author.name}</h3>
                    <span className={`inline-block px-2 py-0.5 rounded text-xs mt-1 ${TYPE_COLORS[author.author_type] || "bg-gray-100 text-gray-800"}`}>
                      {TYPE_LABELS[author.author_type] || author.author_type}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">權威分數</p>
                    <p className="text-lg font-bold text-primary">{author.authority_score}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground">YT</p>
                    <p className="text-sm font-medium">{author.yt_subscribers.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">IG</p>
                    <p className="text-sm font-medium">{author.ig_followers.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">FB</p>
                    <p className="text-sm font-medium">{author.fb_followers.toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                  <span>總粉絲: {totalFollowers(author).toLocaleString()}</span>
                  <span>出書: {author.previous_book_count} 本</span>
                </div>

                {author.primary_platform && (
                  <p className="text-xs text-muted-foreground mb-3">
                    主要平台: {author.primary_platform}
                  </p>
                )}

                {canEditAuthors(userRole as UserRole) && (
                  <div className="flex gap-2 pt-2 border-t border-border/50">
                    <button
                      onClick={() => setEditingId(author.author_id)}
                      className="px-3 py-1 text-xs bg-primary/10 text-primary rounded hover:bg-primary/20"
                    >
                      編輯
                    </button>
                    {userRole === "admin" && (
                      <button
                        onClick={() => handleDelete(author.author_id, author.name)}
                        className="px-3 py-1 text-xs bg-destructive/10 text-destructive rounded hover:bg-destructive/20"
                      >
                        刪除
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-muted-foreground py-12">沒有符合條件的作者。</p>
      )}
    </div>
  );
}
