export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">銷量預測儀表板</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* KPI Cards placeholder */}
        {["總書籍數", "總作者數", "本月銷量", "模型版本"].map((label) => (
          <div key={label} className="bg-card rounded-lg border border-border p-6">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold text-primary mt-2">—</p>
          </div>
        ))}
      </div>
      <p className="text-muted-foreground">圖表將在連接 Supabase 後載入。</p>
    </div>
  );
}
