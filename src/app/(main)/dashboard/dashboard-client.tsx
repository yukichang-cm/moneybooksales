"use client";

import { useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface DashboardData {
  trend_labels: string[];
  paper_monthly: number[];
  ebook_monthly: number[];
  top_paper_names: string[];
  top_paper_vals: number[];
  top_paper_authors: string[];
  key_curves: Record<string, { data: number[]; type: string }>;
  channel_labels: string[];
  channel_vals: number[];
  ebook_ratio: { author: string; paper: number; ebook: number; ratio: number }[];
  yearly_data: { year: number; paper_qty: number; paper_rev: number; ebook_qty: number; ebook_rev: number }[];
  yearly_top5: Record<string, { name: string; author: string; qty: number }[]>;
}

const COLORS = ["#b8860b", "#b22234", "#3a2e1a", "#2563eb", "#16a34a", "#9333ea"];

export function DashboardClient({ data }: { data: DashboardData }) {
  const [selectedYear, setSelectedYear] = useState<string>(
    Object.keys(data.yearly_top5 || {}).sort().pop() || "2024"
  );

  return (
    <div className="space-y-8">
      {/* Row 1: Trend + Top Books */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="每月銷量趨勢 (實體 vs 電子書)">
          <Line
            data={{
              labels: data.trend_labels,
              datasets: [
                {
                  label: "實體書",
                  data: data.paper_monthly,
                  borderColor: "#b8860b",
                  backgroundColor: "rgba(184,134,11,0.1)",
                  fill: true,
                  tension: 0.3,
                  pointRadius: 0,
                },
                {
                  label: "電子書",
                  data: data.ebook_monthly,
                  borderColor: "#b22234",
                  backgroundColor: "rgba(178,34,52,0.1)",
                  fill: true,
                  tension: 0.3,
                  pointRadius: 0,
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: { position: "top" } },
              scales: {
                x: { ticks: { maxTicksLimit: 12 } },
                y: { beginAtZero: true },
              },
            }}
          />
        </ChartCard>

        <ChartCard title="Top 10 書籍 (累計銷量)">
          <Bar
            data={{
              labels: data.top_paper_names?.map((n) => n.length > 12 ? n.slice(0, 12) + "…" : n) || [],
              datasets: [
                {
                  label: "累計銷量",
                  data: data.top_paper_vals || [],
                  backgroundColor: "#b8860b",
                },
              ],
            }}
            options={{
              responsive: true,
              indexAxis: "y",
              plugins: { legend: { display: false } },
              scales: { x: { beginAtZero: true } },
            }}
          />
        </ChartCard>
      </div>

      {/* Row 2: Key Curves + Channel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="關鍵書籍銷售曲線 (月度)">
          <Line
            data={{
              labels: Array.from({ length: 12 }, (_, i) => `M${i + 1}`),
              datasets: Object.entries(data.key_curves || {}).map(([name, curve], i) => ({
                label: name.length > 15 ? name.slice(0, 15) + "…" : name,
                data: Array.isArray(curve) ? curve : curve.data,
                borderColor: COLORS[i % COLORS.length],
                tension: 0.3,
                pointRadius: 2,
                fill: false,
              })),
            }}
            options={{
              responsive: true,
              plugins: { legend: { position: "bottom", labels: { boxWidth: 12, font: { size: 11 } } } },
              scales: { y: { beginAtZero: true } },
            }}
          />
        </ChartCard>

        <ChartCard title="通路銷售佔比">
          <Doughnut
            data={{
              labels: data.channel_labels || [],
              datasets: [
                {
                  data: data.channel_vals || [],
                  backgroundColor: [
                    "#b8860b", "#b22234", "#3a2e1a", "#2563eb",
                    "#16a34a", "#9333ea", "#ea580c", "#64748b",
                  ],
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: { position: "right", labels: { font: { size: 11 } } } },
            }}
          />
        </ChartCard>
      </div>

      {/* Row 3: Ebook Ratio + Yearly Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="電子書佔比 (依作者)">
          <Bar
            data={{
              labels: data.ebook_ratio?.map((r) => r.author) || [],
              datasets: [
                {
                  label: "實體書",
                  data: data.ebook_ratio?.map((r) => r.paper) || [],
                  backgroundColor: "#b8860b",
                },
                {
                  label: "電子書",
                  data: data.ebook_ratio?.map((r) => r.ebook) || [],
                  backgroundColor: "#b22234",
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: { position: "top" } },
              scales: { x: { stacked: true, ticks: { maxRotation: 45 } }, y: { stacked: true, beginAtZero: true } },
            }}
          />
        </ChartCard>

        <ChartCard title="年度銷量彙總">
          <Bar
            data={{
              labels: data.yearly_data?.map((y) => String(y.year)) || [],
              datasets: [
                {
                  label: "實體書銷量",
                  data: data.yearly_data?.map((y) => y.paper_qty) || [],
                  backgroundColor: "#b8860b",
                },
                {
                  label: "電子書銷量",
                  data: data.yearly_data?.map((y) => y.ebook_qty) || [],
                  backgroundColor: "#b22234",
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: { position: "top" } },
              scales: { x: { stacked: false }, y: { beginAtZero: true } },
            }}
          />
        </ChartCard>
      </div>

      {/* Row 4: Yearly Top 5 */}
      <ChartCard title="年度 Top 5 書籍">
        <div className="flex gap-2 mb-4 flex-wrap">
          {Object.keys(data.yearly_top5 || {})
            .sort()
            .map((year) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  selectedYear === year
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {year}
              </button>
            ))}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-3">#</th>
                <th className="text-left py-2 px-3">書名</th>
                <th className="text-left py-2 px-3">作者</th>
                <th className="text-right py-2 px-3">銷量</th>
              </tr>
            </thead>
            <tbody>
              {(data.yearly_top5?.[selectedYear] || []).map((book, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td className="py-2 px-3 font-bold text-primary">{i + 1}</td>
                  <td className="py-2 px-3">{book.name?.length > 40 ? book.name.slice(0, 40) + "…" : book.name}</td>
                  <td className="py-2 px-3">{book.author}</td>
                  <td className="py-2 px-3 text-right font-mono">{book.qty?.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <h3 className="text-sm font-semibold text-foreground mb-4">{title}</h3>
      {children}
    </div>
  );
}
