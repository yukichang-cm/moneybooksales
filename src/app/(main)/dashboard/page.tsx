import { createClient } from "@/lib/supabase/server";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Fetch counts
  const [{ count: bookCount }, { count: authorCount }, { data: modelParam }] =
    await Promise.all([
      supabase.from("books").select("*", { count: "exact", head: true }).eq("is_deleted", false),
      supabase.from("authors").select("*", { count: "exact", head: true }).eq("is_deleted", false),
      supabase
        .from("model_parameters")
        .select("version")
        .order("effective_date", { ascending: false })
        .limit(1)
        .single(),
    ]);

  // Fetch dashboard cache
  const { data: cache } = await supabase
    .from("dashboard_cache")
    .select("data")
    .eq("cache_key", "dashboard_main")
    .single();

  const dashboardData = cache?.data || null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">銷量預測儀表板</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard label="總書籍數" value={bookCount ?? 0} />
        <KpiCard label="總作者數" value={authorCount ?? 0} />
        <KpiCard
          label="年度銷量"
          value={
            dashboardData?.yearly_data
              ? dashboardData.yearly_data[dashboardData.yearly_data.length - 1]?.paper_qty?.toLocaleString() ?? "—"
              : "—"
          }
        />
        <KpiCard label="模型版本" value={modelParam?.version ?? "—"} />
      </div>

      {/* Charts — client component */}
      {dashboardData ? (
        <DashboardClient data={dashboardData} />
      ) : (
        <p className="text-muted-foreground">尚無儀表板資料。</p>
      )}
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="text-2xl font-bold text-primary mt-2">{value}</p>
    </div>
  );
}
