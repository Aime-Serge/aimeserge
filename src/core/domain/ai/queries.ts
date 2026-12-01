import { createServerSupabaseClient } from "@/infrastructure/database/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { type KnowledgeMatch } from "./types";
import { SYSTEM_PROMPT } from "./constants";
import { SITE } from "@/config/site";
import { getExperiences, getProfile, getProjects } from "@/core/domain/portfolio/queries";
import { getResearch } from "@/core/domain/research/queries";
import { findPages, type PageHit } from "@/core/domain/search/findPages";

const apiKey = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY || "";

/** Notes added in Admin → Assistant knowledge, matched by meaning. Empty when there is no key or no notes. */
export async function searchKnowledge(query: string, limit: number = 3): Promise<KnowledgeMatch[]> {
  if (!apiKey()) return [];
  try {
    const supabase = createServerSupabaseClient();
    const model = new GoogleGenerativeAI(apiKey()).getGenerativeModel({ model: "gemini-embedding-001" });
    const embedding = (await model.embedContent(query)).embedding.values;
    const { data: chunks, error } = await supabase.rpc("match_knowledge", {
      query_embedding: embedding,
      match_threshold: 0.5,
      match_count: limit,
    });
    if (error) throw error;
    return (chunks ?? []) as KnowledgeMatch[];
  } catch (e) {
    console.error("Knowledge search failed:", e instanceof Error ? e.message : e);
    return [];
  }
}

/**
 * A short, always-available summary of who Aime is and what is on the site,
 * from the same content the pages show. The assistant can answer the basics
 * even when the knowledge notes are empty.
 */
let overviewCache: { at: number; text: Promise<string> } | null = null;

/** The overview, rebuilt at most once a minute per server. */
function siteOverview(): Promise<string> {
  if (!overviewCache || Date.now() - overviewCache.at > 60_000) {
    const text = buildOverview();
    overviewCache = { at: Date.now(), text };
    text.catch(() => { overviewCache = null; });
  }
  return overviewCache.text;
}

async function buildOverview(): Promise<string> {
  const [profile, projects, research, roles] = await Promise.all([
    getProfile().catch(() => null),
    getProjects().catch(() => []),
    getResearch().catch(() => []),
    getExperiences().catch(() => []),
  ]);
  const lines = [
    `${SITE.name}: ${SITE.headline}. Based in ${profile?.location || SITE.location}.`,
    `In one line: ${profile?.headline || SITE.positioning}`,
    profile?.bio ? `Intro: ${profile.bio}` : "",
    "",
    "Ventures and projects (title · role · what it does · page):",
    ...projects
      .filter((p) => p.isVisible !== false)
      .slice(0, 14)
      .map((p) => `- ${p.title} · ${p.role || ""}${p.isCurrent ? " · current" : ""} · ${p.tagline || p.summary || ""} · /projects/${p.slug || p.id}`),
    "",
    "Research (title · status · page):",
    ...research.slice(0, 8).map((r) => `- ${r.title} · ${r.status || "published"} · /research/${r.slug}`),
    "",
    "Recent roles:",
    ...roles.slice(0, 8).map((e) => `- ${e.title}, ${e.company?.name || ""} (${(e.startDate || "").slice(0, 7)} to ${e.endDate ? e.endDate.slice(0, 7) : "now"})`),
    "",
    "Main pages: /about (story and values), /projects, /research, /blog, /resume (experience, education, certificates, CV), /contact (hire, partner, invest, collaborate).",
  ];
  return lines.filter((l, i, all) => l !== "" || all[i - 1] !== "").join("\n");
}

/** Keep the most relevant part of a long page: the paragraphs that mention the question's words. */
function excerpt(text: string, query: string, max = 1400): string {
  const clean = text.replace(/[ \t]+/g, " ").trim();
  if (clean.length <= max) return clean;
  const words = query.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
  const parts = clean.split(/\n+|(?<=\.)\s+/);
  const scored = parts.map((p, i) => ({ p, i, s: words.filter((w) => p.toLowerCase().includes(w)).length }));
  const picked = scored.filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i);
  const chosen = (picked.length ? picked : scored).slice(0, 12).sort((a, b) => a.i - b.i);
  let out = "";
  for (const { p } of chosen) {
    if ((out + " " + p).length > max) break;
    out += (out ? " " : "") + p;
  }
  return out || clean.slice(0, max);
}

/**
 * Everything the assistant needs for one question, plus the pages to show under its answer.
 * `searchQuery` may include the previous question, so "tell me more" keeps the topic.
 */
export async function assembleAIContext(searchQuery: string): Promise<{ context: string; pages: PageHit[] }> {
  const [overview, knowledge, pages] = await Promise.all([
    siteOverview(),
    searchQuery ? searchKnowledge(searchQuery, 4) : Promise.resolve([]),
    searchQuery ? findPages(searchQuery, { limit: 5, mode: "any" }) : Promise.resolve([]),
  ]);

  const parts = [`SITE OVERVIEW\n${overview}`];
  if (pages.length) {
    parts.push(
      "CONTENT THAT MATCHES THE QUESTION (these pages are shown to the visitor as links under your answer)\n"
        + pages.map((p, i) => [
          `[${i + 1}] ${p.title} (${p.kind === "link" ? "external link" : p.kind}) · ${p.href}`,
          `    Summary: ${p.snippet}`,
          // Full text for the best matches, so details come from the page itself.
          i < 3 && (p.short || p.body) ? `    Content: ${excerpt(`${p.short}\n${p.body}`, searchQuery)}` : "",
        ].filter(Boolean).join("\n")).join("\n"),
    );
  }
  if (knowledge.length) {
    parts.push("NOTES FROM AIME\n" + knowledge.map((k) => `- ${k.content}`).join("\n"));
  }
  return { context: parts.join("\n\n"), pages };
}

export function getSystemPrompt(context: string) {
  return `${SYSTEM_PROMPT}\n${context}`;
}
