# Handoff Report — GEM Web Platform

> 最後更新: 2026-04-14

## Project: gem-web-platform
- **Type**: Next.js 16 + Supabase + Chart.js 全端 Web 應用
- **Git**: master branch → `git@github-cmoney:yukichang-cm/moneybooksales.git` (SSH)
- **位置**: `D:\claude project\gem-web-platform`
- **關聯專案**: `D:\claude project\booksales_Prediction_model`（原始模型+資料來源）

## 專案背景

將 GEM 圖書銷量預測模型（原 Python + HTML 單機系統）Web 化，使用 Supabase 作為後端資料庫 + Auth，部署在 Vercel。MVP 目標是讓編輯/行銷人員可透過瀏覽器使用預測工具。

## 技術架構

- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui v4
- **Backend**: Supabase (PostgreSQL + Auth + RLS)
- **Charts**: Chart.js + react-chartjs-2
- **Auth**: Supabase Email/Password, JWT, RBAC (5 roles)
- **品牌色**: gold #b8860b, cream #faf6ed, red #b22234, dark #3a2e1a

## 檔案結構

```
gem-web-platform/
├── HANDOFF.md                          # 本檔案
├── .env.local                          # Supabase keys（不進 git）
├── .env.local.example                  # 環境變數模板
├── package.json                        # Next.js + supabase + chart.js
│
├── supabase/migrations/
│   ├── 001_initial_schema.sql          # 8 張表 (profiles, authors, books, monthly_sales, predictions, author_metrics_history, model_parameters, dashboard_cache)
│   ├── 002_rls_policies.sql            # RLS 策略 (RBAC: admin/manager/editor/marketing/pending/suspended)
│   └── 003_triggers.sql                # auto-create profile + auto-update updated_at
│
├── scripts/
│   └── migrate_to_supabase.js          # SQLite → Supabase 遷移腳本（已執行完成）
│
├── src/
│   ├── middleware.ts                    # 路由保護（未登入→/login, pending/suspended 封鎖）
│   │
│   ├── lib/
│   │   ├── supabase/client.ts          # Browser Supabase client
│   │   ├── supabase/server.ts          # Server Supabase client (cookies)
│   │   ├── supabase/admin.ts           # Admin client (service_role key)
│   │   └── auth.ts                     # RBAC 權限 helper (canEditAuthors, canRunPrediction 等)
│   │
│   ├── components/
│   │   ├── sidebar.tsx                 # 左側導航（依角色過濾 menu）
│   │   └── user-nav.tsx                # 頂部使用者資訊 + 登出
│   │
│   └── app/
│       ├── globals.css                 # 品牌色 CSS variables
│       ├── auth/callback/route.ts      # Auth callback (email驗證/密碼重設)
│       │
│       ├── (auth)/
│       │   ├── layout.tsx              # 置中卡片 + GEM Logo
│       │   ├── login/page.tsx          # 登入頁（含 pending/suspended 檢查）
│       │   ├── register/page.tsx       # 註冊頁（姓名+部門+角色）
│       │   └── forgot-password/page.tsx
│       │
│       └── (main)/
│           ├── layout.tsx              # 主 Layout (Sidebar + Header + Content)
│           ├── dashboard/
│           │   ├── page.tsx            # Server: KPI cards + 從 dashboard_cache 取資料
│           │   └── dashboard-client.tsx # Client: 6 組 Chart.js 圖表 + 年度 Top5 表格
│           ├── authors/
│           │   ├── page.tsx            # Server: 查詢 authors 表
│           │   └── authors-client.tsx  # Client: 卡片列表 + 搜尋/篩選 + inline 編輯
│           ├── books/
│           │   ├── page.tsx            # Server: 查詢 books JOIN authors
│           │   └── books-client.tsx    # Client: 表格列表 + 搜尋/排序 + 軟刪除
│           ├── predictor/page.tsx      # 預測工具（placeholder，待接 FastAPI）
│           └── admin/users/
│               ├── page.tsx            # Server: admin-only guard + 查詢 profiles
│               └── admin-users-client.tsx # Client: 待審核區 + 角色管理下拉
```

## Supabase 設定

- **Project URL**: `https://ygrxahesphtqtjnqqmpp.supabase.co`
- **8 張表**: profiles, authors, books, monthly_sales, predictions, author_metrics_history, model_parameters, dashboard_cache
- **RLS 啟用**: 所有表都有 row-level security policies
- **Trigger**: 新使用者註冊自動建立 profile (role=pending)
- **已遷移資料**: 67 authors, 117 books, 6 predictions, 1 model_parameters, dashboard_cache

## SSH 雙帳號設定

```
# ~/.ssh/config
Host github-personal    → mogamiyuki010 (個人)
Host github-cmoney      → yukichang-cm (公司)
```

Git remote 使用 `git@github-cmoney:yukichang-cm/moneybooksales.git`

## 已完成項目 (截至 2026-04-14)

| Step | 內容 | 狀態 |
|------|------|------|
| 1 | 專案初始化 (Next.js + Tailwind + shadcn) | ✅ 完成 |
| 2 | Supabase Schema (8 tables + RLS + triggers) | ✅ 完成 |
| 3 | Auth 登入/註冊/忘記密碼 | ✅ 完成 |
| 4 | Layout + Sidebar + 導航 | ✅ 完成 |
| 5 | Dashboard 圖表 (6 組 Chart.js) | ✅ 完成 |
| 6 | 作者管理 (卡片列表 + CRUD) | ✅ 完成 |
| 7 | 書籍管理 (表格 + 搜尋/排序) | ✅ 完成 |
| 10 | 帳號管理 (審核 + 角色管理) | ✅ 完成 |
| 11 | 資料遷移 (SQLite → Supabase) | ✅ 完成 |

## 待辦事項

| # | 項目 | 優先級 | 說明 |
|---|------|--------|------|
| 1 | **Predictor 預測工具 UI** | 高 | 左右雙面板，作者選擇自動帶入，呼叫 FastAPI |
| 2 | **Python FastAPI 預測服務** | 高 | 從 predictor_v2.py 包裝 API，JWT 驗證 |
| 3 | **部署 Vercel + Railway** | 中 | 前端 Vercel，API Railway |
| 4 | **作者/書籍詳情頁** | 中 | authors/[id], books/[id] 子頁面 |
| 5 | **預測歷史紀錄** | 低 | predictor/history 頁面 |

## 執行指令

```bash
# 開發
cd "D:/claude project/gem-web-platform"
npm run dev          # → http://localhost:3000

# 建構
npm run build

# 遷移（已完成，除非重建 DB）
npm install better-sqlite3
node scripts/migrate_to_supabase.js

# Git push（使用公司帳號 SSH）
git push origin master
```

## 帳號資訊

- **Admin 帳號**: Yuki (yuki_chang@cmoney.com.tw), role=admin
- **Supabase Dashboard**: https://supabase.com/dashboard
