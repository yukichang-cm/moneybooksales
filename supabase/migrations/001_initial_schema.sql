-- GEM Web Platform - Initial Schema
-- Migrated from SQLite (booksales_Prediction_model/db/schema.sql) → PostgreSQL (Supabase)

-- ============================================================
-- 使用者擴充資料（連結 Supabase Auth）
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    department TEXT CHECK (department IN ('editorial', 'marketing', 'operations', 'other')),
    role TEXT NOT NULL DEFAULT 'pending'
        CHECK (role IN ('admin', 'manager', 'editor', 'marketing', 'pending', 'suspended')),
    approved_by UUID REFERENCES auth.users(id),
    approved_at TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 作者資料表
-- ============================================================
CREATE TABLE IF NOT EXISTS authors (
    author_id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    author_type TEXT NOT NULL CHECK (author_type IN ('KOP', 'KOC', 'Co-Branding', 'Debut')),
    primary_platform TEXT,
    yt_subscribers INTEGER DEFAULT 0,
    ig_followers INTEGER DEFAULT 0,
    fb_followers INTEGER DEFAULT 0,
    cmoney_followers INTEGER DEFAULT 0,
    course_students INTEGER DEFAULT 0,
    app_subscribers INTEGER DEFAULT 0,
    previous_book_count INTEGER DEFAULT 0,
    authority_score REAL DEFAULT 0.0,
    mentor_author_id BIGINT REFERENCES authors(author_id),
    notes TEXT,
    snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 書籍資料表
-- ============================================================
CREATE TABLE IF NOT EXISTS books (
    book_id BIGSERIAL PRIMARY KEY,
    product_id TEXT,
    title TEXT NOT NULL,
    author_id BIGINT NOT NULL REFERENCES authors(author_id),
    category TEXT NOT NULL DEFAULT '商業財經',
    subcategory TEXT,
    price_ntd INTEGER,
    page_count INTEGER,
    format TEXT DEFAULT 'single' CHECK (format IN ('single', 'set', 'upper_lower')),
    publish_date DATE,
    first_print_run INTEGER,
    author_type_at_publish TEXT,
    is_sequel BOOLEAN DEFAULT FALSE,
    predecessor_book_id BIGINT REFERENCES books(book_id),
    nth_book INTEGER DEFAULT 1,
    notes TEXT,
    is_deleted BOOLEAN DEFAULT FALSE,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 月度銷售追蹤表
-- ============================================================
CREATE TABLE IF NOT EXISTS monthly_sales (
    sale_id BIGSERIAL PRIMARY KEY,
    book_id BIGINT NOT NULL REFERENCES books(book_id),
    month_number INTEGER NOT NULL,
    units_sold INTEGER NOT NULL DEFAULT 0,
    cumulative_units INTEGER NOT NULL DEFAULT 0,
    channel_online INTEGER DEFAULT 0,
    channel_physical INTEGER DEFAULT 0,
    channel_direct INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (book_id, month_number)
);

-- ============================================================
-- 預測紀錄表
-- ============================================================
CREATE TABLE IF NOT EXISTS predictions (
    prediction_id BIGSERIAL PRIMARY KEY,
    book_id BIGINT NOT NULL REFERENCES books(book_id),
    predicted_date DATE NOT NULL DEFAULT CURRENT_DATE,
    model_version TEXT NOT NULL DEFAULT 'v2.0',
    print_run_low INTEGER,
    print_run_high INTEGER,
    sales_6m_low INTEGER,
    sales_6m_high INTEGER,
    sales_fy_low INTEGER,
    sales_fy_high INTEGER,
    actual_6m_sales INTEGER,
    actual_fy_sales INTEGER,
    error_pct_6m REAL,
    error_pct_fy REAL,
    params_snapshot JSONB,
    notes TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 作者社群指標歷史快照
-- ============================================================
CREATE TABLE IF NOT EXISTS author_metrics_history (
    metric_id BIGSERIAL PRIMARY KEY,
    author_id BIGINT NOT NULL REFERENCES authors(author_id),
    snapshot_date DATE NOT NULL,
    yt_subscribers INTEGER DEFAULT 0,
    ig_followers INTEGER DEFAULT 0,
    fb_followers INTEGER DEFAULT 0,
    cmoney_followers INTEGER DEFAULT 0,
    course_students INTEGER DEFAULT 0,
    google_trends_index REAL,
    engagement_rate REAL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 模型參數版本追蹤
-- ============================================================
CREATE TABLE IF NOT EXISTS model_parameters (
    param_id BIGSERIAL PRIMARY KEY,
    version TEXT NOT NULL,
    effective_date DATE NOT NULL,
    parameters JSONB NOT NULL,
    calibration_source TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 儀表板快取
-- ============================================================
CREATE TABLE IF NOT EXISTS dashboard_cache (
    id SERIAL PRIMARY KEY,
    cache_key TEXT UNIQUE NOT NULL,
    data JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 索引
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_authors_type ON authors(author_type);
CREATE INDEX IF NOT EXISTS idx_authors_not_deleted ON authors(is_deleted) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author_id);
CREATE INDEX IF NOT EXISTS idx_books_publish_date ON books(publish_date);
CREATE INDEX IF NOT EXISTS idx_books_not_deleted ON books(is_deleted) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_monthly_sales_book ON monthly_sales(book_id);
CREATE INDEX IF NOT EXISTS idx_predictions_book ON predictions(book_id);
CREATE INDEX IF NOT EXISTS idx_predictions_date ON predictions(predicted_date);
CREATE INDEX IF NOT EXISTS idx_author_metrics_author ON author_metrics_history(author_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
