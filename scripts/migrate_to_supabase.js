/**
 * Migrate data from SQLite (booksales.db) → Supabase PostgreSQL
 * Run: node scripts/migrate_to_supabase.js
 */
const { createClient } = require("@supabase/supabase-js");
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const SUPABASE_URL = "https://ygrxahesphtqtjnqqmpp.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlncnhhaGVzcGh0cXRqbnFxbXBwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjA4MjgwOSwiZXhwIjoyMDkxNjU4ODA5fQ.zSoOpT1xPdA-7SYRXHo4JWYePofpiHW4Xv8gHYi8824";

const DB_PATH = path.resolve(__dirname, "../../booksales_Prediction_model/db/booksales.db");
const DASHBOARD_JSON = path.resolve(__dirname, "../../booksales_Prediction_model/data/dashboard_data.json");

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function migrate() {
  console.log("Opening SQLite:", DB_PATH);
  const db = new Database(DB_PATH, { readonly: true });

  // 1. Authors
  const authors = db.prepare("SELECT * FROM authors").all();
  console.log(`\nMigrating ${authors.length} authors...`);

  // Build old_id → new_id mapping (without mentor first)
  const authorIdMap = {};
  for (const a of authors) {
    const row = {
      name: a.name,
      author_type: a.author_type,
      primary_platform: a.primary_platform,
      yt_subscribers: a.yt_subscribers || 0,
      ig_followers: a.ig_followers || 0,
      fb_followers: a.fb_followers || 0,
      cmoney_followers: a.cmoney_followers || 0,
      course_students: a.course_students || 0,
      app_subscribers: a.app_subscribers || 0,
      previous_book_count: a.previous_book_count || 0,
      authority_score: a.authority_score || 0,
      notes: a.notes,
      snapshot_date: a.snapshot_date || new Date().toISOString().slice(0, 10),
      is_deleted: false,
    };
    const { data, error } = await supabase.from("authors").insert(row).select("author_id").single();
    if (error) {
      console.error(`  ERROR author ${a.name}:`, error.message);
    } else {
      authorIdMap[a.author_id] = data.author_id;
      process.stdout.write(".");
    }
  }
  console.log(`\n  ✓ ${Object.keys(authorIdMap).length} authors migrated`);

  // Update mentor_author_id
  for (const a of authors) {
    if (a.mentor_author_id && authorIdMap[a.mentor_author_id]) {
      await supabase
        .from("authors")
        .update({ mentor_author_id: authorIdMap[a.mentor_author_id] })
        .eq("author_id", authorIdMap[a.author_id]);
    }
  }

  // 2. Books
  const books = db.prepare("SELECT * FROM books").all();
  console.log(`\nMigrating ${books.length} books...`);

  const bookIdMap = {};
  for (const b of books) {
    const newAuthorId = authorIdMap[b.author_id];
    if (!newAuthorId) {
      console.error(`  SKIP book "${b.title}" — author_id ${b.author_id} not found`);
      continue;
    }
    const row = {
      product_id: b.product_id,
      title: b.title,
      author_id: newAuthorId,
      category: b.category || "商業財經",
      subcategory: b.subcategory,
      price_ntd: b.price_ntd,
      page_count: b.page_count,
      format: b.format || "single",
      publish_date: b.publish_date,
      first_print_run: b.first_print_run,
      author_type_at_publish: b.author_type_at_publish,
      is_sequel: b.is_sequel === 1,
      nth_book: b.nth_book || 1,
      notes: b.notes,
      is_deleted: false,
    };
    const { data, error } = await supabase.from("books").insert(row).select("book_id").single();
    if (error) {
      console.error(`  ERROR book "${b.title}":`, error.message);
    } else {
      bookIdMap[b.book_id] = data.book_id;
      process.stdout.write(".");
    }
  }
  console.log(`\n  ✓ ${Object.keys(bookIdMap).length} books migrated`);

  // Update predecessor_book_id
  for (const b of books) {
    if (b.predecessor_book_id && bookIdMap[b.predecessor_book_id]) {
      await supabase
        .from("books")
        .update({ predecessor_book_id: bookIdMap[b.predecessor_book_id] })
        .eq("book_id", bookIdMap[b.book_id]);
    }
  }

  // 3. Monthly sales
  const sales = db.prepare("SELECT * FROM monthly_sales").all();
  console.log(`\nMigrating ${sales.length} monthly_sales...`);
  let salesCount = 0;
  for (const s of sales) {
    const newBookId = bookIdMap[s.book_id];
    if (!newBookId) continue;
    const row = {
      book_id: newBookId,
      month_number: s.month_number,
      units_sold: s.units_sold,
      cumulative_units: s.cumulative_units,
      channel_online: s.channel_online || 0,
      channel_physical: s.channel_physical || 0,
      channel_direct: s.channel_direct || 0,
      notes: s.notes,
    };
    const { error } = await supabase.from("monthly_sales").insert(row);
    if (!error) salesCount++;
  }
  console.log(`  ✓ ${salesCount} monthly_sales migrated`);

  // 4. Predictions
  const preds = db.prepare("SELECT * FROM predictions").all();
  console.log(`\nMigrating ${preds.length} predictions...`);
  let predCount = 0;
  for (const p of preds) {
    const newBookId = bookIdMap[p.book_id];
    if (!newBookId) continue;
    const row = {
      book_id: newBookId,
      predicted_date: p.predicted_date,
      model_version: p.model_version,
      print_run_low: p.print_run_low,
      print_run_high: p.print_run_high,
      sales_6m_low: p.sales_6m_low,
      sales_6m_high: p.sales_6m_high,
      sales_fy_low: p.sales_fy_low,
      sales_fy_high: p.sales_fy_high,
      actual_6m_sales: p.actual_6m_sales,
      actual_fy_sales: p.actual_fy_sales,
      error_pct_6m: p.error_pct_6m,
      error_pct_fy: p.error_pct_fy,
      params_snapshot: p.params_snapshot ? JSON.parse(p.params_snapshot) : null,
      notes: p.notes,
    };
    const { error } = await supabase.from("predictions").insert(row);
    if (!error) predCount++;
  }
  console.log(`  ✓ ${predCount} predictions migrated`);

  // 5. Author metrics history
  const metrics = db.prepare("SELECT * FROM author_metrics_history").all();
  console.log(`\nMigrating ${metrics.length} author_metrics_history...`);
  let metricCount = 0;
  for (const m of metrics) {
    const newAuthorId = authorIdMap[m.author_id];
    if (!newAuthorId) continue;
    const row = {
      author_id: newAuthorId,
      snapshot_date: m.snapshot_date,
      yt_subscribers: m.yt_subscribers || 0,
      ig_followers: m.ig_followers || 0,
      fb_followers: m.fb_followers || 0,
      cmoney_followers: m.cmoney_followers || 0,
      course_students: m.course_students || 0,
      google_trends_index: m.google_trends_index,
      engagement_rate: m.engagement_rate,
      notes: m.notes,
    };
    const { error } = await supabase.from("author_metrics_history").insert(row);
    if (!error) metricCount++;
  }
  console.log(`  ✓ ${metricCount} author_metrics_history migrated`);

  // 6. Model parameters
  const params = db.prepare("SELECT * FROM model_parameters").all();
  console.log(`\nMigrating ${params.length} model_parameters...`);
  let paramCount = 0;
  for (const p of params) {
    const row = {
      version: p.version,
      effective_date: p.effective_date,
      parameters: p.parameters ? JSON.parse(p.parameters) : {},
      calibration_source: p.calibration_source,
      notes: p.notes,
    };
    const { error } = await supabase.from("model_parameters").insert(row);
    if (!error) paramCount++;
  }
  console.log(`  ✓ ${paramCount} model_parameters migrated`);

  // 7. Dashboard cache
  console.log("\nSeeding dashboard_cache...");
  const dashData = JSON.parse(fs.readFileSync(DASHBOARD_JSON, "utf-8"));
  const { error: cacheErr } = await supabase
    .from("dashboard_cache")
    .upsert({ cache_key: "dashboard_main", data: dashData, updated_at: new Date().toISOString() });
  if (cacheErr) console.error("  ERROR:", cacheErr.message);
  else console.log("  ✓ dashboard_cache seeded");

  db.close();
  console.log("\n=== Migration complete! ===");
}

migrate().catch(console.error);
