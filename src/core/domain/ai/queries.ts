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
async function siteOverview(): Promise<string> {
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

/** Everything the assistant needs for one question, plus the pages to show under its answer. */
export async function assembleAIContext(query: string): Promise<{ context: string; pages: PageHit[] }> {
  const [overview, knowledge, pages] = await Promise.all([
    siteOverview(),
    query ? searchKnowledge(query, 4) : Promise.resolve([]),
    query ? findPages(query, { limit: 4, mode: "any" }) : Promise.resolve([]),
  ]);

  const parts = [`SITE OVERVIEW\n${overview}`];
  if (pages.length) {
    parts.push(
      "PAGES THAT MATCH THE QUESTION (shown to the visitor as links under your answer)\n"
        + pages.map((p) => `- ${p.title} (${p.kind}) · ${p.href} · ${p.snippet}`).join("\n"),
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
