export default function PredictorPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-foreground mb-6">新書銷量預測工具</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input panel */}
        <div className="bg-card rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold mb-4">輸入參數</h2>
          <p className="text-muted-foreground">預測表單建構中...</p>
        </div>
        {/* Result panel */}
        <div className="bg-card rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold mb-4">預測結果</h2>
          <p className="text-muted-foreground">請先填寫左側參數後執行預測。</p>
        </div>
      </div>
    </div>
  );
}
