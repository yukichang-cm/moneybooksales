export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary">GEM</h1>
          <p className="text-sm text-muted-foreground mt-1">金尉出版 圖書銷量預測平台</p>
        </div>
        {children}
      </div>
    </div>
  );
}
