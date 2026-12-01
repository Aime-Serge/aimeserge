import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/infrastructure/database/server";
import { rateLimit } from "@/infrastructure/security/rateLimit";
import type { SearchResult, SearchResultType } from "@/types/search";
import { findPages } from "@/core/domain/search/findPages";

/**
 * Site search with Postgres full-text search (`search_site` RPC).
 * No AI call per query: free and fast. CDN-cached per query string for 5 minutes.
 */
type Row = { id: string; kind: SearchResultType; title: string; snippet: string; href: string; tags: string[] | null; rank: number };

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
  const limited = await rateLimit.check(60, 60_000, `search:${ip}`);
  if (!limited.success) {
    return NextResponse.json({ error: "Too many searches. Please wait a moment." }, { status: 429 });
  }

  const query = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 100);
  const requested = Number(request.nextUrl.searchParams.get("limit") || 8);
  const limit = Number.isFinite(requested) ? Math.min(Math.max(requested, 1), 20) : 8;

  if (query.length < 2) return NextResponse.json({ query, results: [] });

  let rows: Row[] = [];

  try {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase.rpc("search_site", { q: query, max_results: limit });
    if (error) throw error;
    rows = (data as Row[]) || [];
  } catch (e) {
    // Database not reachable or search function missing: search what the pages show instead.
    console.error("search_site unavailable, searching page content:", e instanceof Error ? e.message : e);
  }

  // Nothing from the database (e.g. it's empty and pages show built-in content):
  // search the same content the public pages show, so visitors always get answers.
  if (rows.length === 0) rows = (await findPages(query, { limit, mode: "all" })).map((h) => ({ ...h, tags: [] }));

  const top = Math.max(...rows.map((r) => r.rank || 0), 0.0001);
  const results: SearchResult[] = rows.map((r) => ({
    id: r.id,
    type: r.kind,
    title: r.title,
    snippet: r.snippet,
    href: r.href,
    tags: r.tags || [],
    score: Math.round(((r.rank || 0) / top) * 100),
  }));

  return NextResponse.json(
    { query, results },
    { headers: { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" } },
  );
}
