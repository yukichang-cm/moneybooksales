-- RLS Policies for GEM Web Platform
-- Role hierarchy: admin > manager > editor > marketing > pending/suspended

-- Helper function: get current user's role
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper function: check if user is active (not pending/suspended)
CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN AS $$
  SELECT role NOT IN ('pending', 'suspended') FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- profiles
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Admin can read all profiles"
    ON profiles FOR SELECT
    USING (public.get_user_role() = 'admin');

CREATE POLICY "Admin can update all profiles"
    ON profiles FOR UPDATE
    USING (public.get_user_role() = 'admin');

CREATE POLICY "Users can update own display_name"
    ON profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- ============================================================
-- authors
-- ============================================================
ALTER TABLE authors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active users can read authors"
    ON authors FOR SELECT
    USING (public.is_active_user() AND is_deleted = FALSE);

CREATE POLICY "Editor/Admin can insert authors"
    ON authors FOR INSERT
    WITH CHECK (public.get_user_role() IN ('admin', 'editor'));

CREATE POLICY "Editor/Admin can update authors"
    ON authors FOR UPDATE
    USING (public.get_user_role() IN ('admin', 'editor'));

CREATE POLICY "Admin can delete authors"
    ON authors FOR DELETE
    USING (public.get_user_role() = 'admin');

-- ============================================================
-- books
-- ============================================================
ALTER TABLE books ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active users can read books"
    ON books FOR SELECT
    USING (public.is_active_user() AND is_deleted = FALSE);

CREATE POLICY "Editor/Admin can insert books"
    ON books FOR INSERT
    WITH CHECK (public.get_user_role() IN ('admin', 'editor'));

CREATE POLICY "Editor/Admin can update books"
    ON books FOR UPDATE
    USING (public.get_user_role() IN ('admin', 'editor'));

CREATE POLICY "Admin can delete books"
    ON books FOR DELETE
    USING (public.get_user_role() = 'admin');

-- ============================================================
-- monthly_sales (read-only for all active users)
-- ============================================================
ALTER TABLE monthly_sales ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active users can read monthly_sales"
    ON monthly_sales FOR SELECT
    USING (public.is_active_user());

-- ============================================================
-- predictions
-- ============================================================
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active users can read predictions"
    ON predictions FOR SELECT
    USING (public.is_active_user());

CREATE POLICY "Editor/Admin can insert predictions"
    ON predictions FOR INSERT
    WITH CHECK (public.get_user_role() IN ('admin', 'editor'));

-- No UPDATE or DELETE policies — predictions are immutable

-- ============================================================
-- author_metrics_history
-- ============================================================
ALTER TABLE author_metrics_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active users can read metrics"
    ON author_metrics_history FOR SELECT
    USING (public.is_active_user());

CREATE POLICY "Editor/Admin/Marketing can insert metrics"
    ON author_metrics_history FOR INSERT
    WITH CHECK (public.get_user_role() IN ('admin', 'editor', 'marketing'));

-- ============================================================
-- model_parameters (read-only)
-- ============================================================
ALTER TABLE model_parameters ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active users can read model_parameters"
    ON model_parameters FOR SELECT
    USING (public.is_active_user());

-- ============================================================
-- dashboard_cache (read-only for active users)
-- ============================================================
ALTER TABLE dashboard_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Active users can read dashboard_cache"
    ON dashboard_cache FOR SELECT
    USING (public.is_active_user());
