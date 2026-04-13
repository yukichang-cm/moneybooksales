export default function BooksPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">書籍管理</h1>
      </div>
      <p className="text-muted-foreground">書籍列表將在連接 Supabase 後載入。</p>
    </div>
  );
}
