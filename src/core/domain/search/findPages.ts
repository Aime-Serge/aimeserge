import type { SearchResultType } from "@/types/search";
import { getProjects, getPublishedArticles } from "@/core/domain/portfolio/queries";
import { getResearch } from "@/core/domain/research/queries";

/**
 * Finds the pages on this site that match a query, from the same content the
 * public pages show (database, or the built-in copy while it is empty).
 * Used by the AI assistant (which is the site's search) and /api/v1/search.
 * No AI call: free, fast and always available.
 */
export type PageHit = {
  id: string;
  kind: SearchResultType;
  title: string;
  snippet: string;
  href: string;
  tags: string[];
  rank: number;
};

/**
 * "all": every word must appear (precise, for short keyword searches).
 * "any": the more words match, the higher the rank (for questions such as
 * "find his health projects").
 */
type Mode = "all" | "any";

// Words that say nothing about which page is wanted.
const STOP = new Set(
  ("a an and are about any can could did do does find for from get give go has have he her him his how i is it its me "
    + "my of on or please search see show so tell the their them there this to was what when where which why will "
    + "with work works you your aime serge ukobizaba aime's").split(" "),
);

// The main pages, found by the words people use for them.
const SECTIONS: Array<{ title: string; href: string; snippet: string; words: string[] }> = [
  { title: "About", href: "/about", snippet: "Who Aime is, his story, what he believes and who he builds with.", words: ["story", "background", "bio", "biography", "who", "believe", "values", "photo"] },
  { title: "Resume", href: "/resume", snippet: "Experience, education, certificates and skills. Download the CV.", words: ["resume", "cv", "experience", "education", "certificate", "certificates", "skills", "jobs", "roles", "career", "qualifications"] },
  { title: "Contact", href: "/contact", snippet: "Hire, partner, invest or collaborate: send a message.", words: ["contact", "email", "reach", "hire", "hiring", "touch", "message", "partner", "partnership", "invest", "collaborate", "meeting"] },
  { title: "Projects & ventures", href: "/projects", snippet: "Every venture and project, with the problem it solves.", words: ["projects", "project", "ventures", "venture", "startups", "portfolio", "products", "built"] },
  { title: "Research", href: "/research", snippet: "Studies and papers on the risks facing communities, people and organisations.", words: ["research", "papers", "paper", "studies", "study", "publications"] },
  { title: "Blog", href: "/blog", snippet: "Articles and short posts in plain language.", words: ["blog", "articles", "article", "posts", "writing", "news"] },
];

function wordsOf(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w));
}

// Words that point to a kind of page ("health projects" means projects about health).
// They pick the kind; they are not searched for in the text.
const KIND_WORDS: Record<"project" | "research" | "blog", string[]> = {
  project: ["project", "venture", "startup", "product", "portfolio", "built"],
  research: ["research", "paper", "study", "studie", "publication"],
  blog: ["blog", "article", "post", "writing"],
};

// Words that only point to a main page (About, Resume, Contact): never searched for in project text.
const PAGE_ONLY = new Set(["who", "story", "background", "bio", "biography", "believe", "value", "photo", "resume", "cv", "download",
  "contact", "email", "reach", "hire", "hiring", "touch", "message", "meeting", "experience", "education", "certificate", "skill", "career", "qualification", "job", "role"]);

/** Plural and singular match each other ("projects" finds "project"). */
const stem = (w: string) => (w.length > 4 && w.endsWith("s") ? w.slice(0, -1) : w);

export async function findPages(query: string, { limit = 5, mode = "any" as Mode } = {}): Promise<PageHit[]> {
  const words = wordsOf(query);
  if (!words.length) return [];
  const stems = words.map(stem);
  const kinds = (Object.keys(KIND_WORDS) as Array<keyof typeof KIND_WORDS>).filter((k) => stems.some((w) => KIND_WORDS[k].includes(w)));
  const kindWords = new Set(Object.values(KIND_WORDS).flat());
  // The words searched for in titles and text: not kind words, not main-page words.
  const topic = stems.filter((w) => !kindWords.has(w) && !PAGE_ONLY.has(w));

  const [projects, research, articles] = await Promise.all([
    getProjects().catch(() => []),
    getResearch().catch(() => []),
    getPublishedArticles(50).catch(() => []),
  ]);

  // Title matches count most, then short descriptions, then tags and body text.
  // A page of the kind asked for ("projects") gets a bonus once its topic matches.
  const score = (kind: "project" | "research" | "blog", title: string, short: string, rest: string) => {
    const t = title.toLowerCase(), s = short.toLowerCase(), r = rest.toLowerCase();
    const searchFor = mode === "all" ? stems : topic;
    let total = 0;
    for (const w of searchFor) {
      const hit = t.includes(w) ? 5 : s.includes(w) ? 3 : r.includes(w) ? 1 : 0;
      if (!hit && mode === "all") return 0;
      total += hit;
    }
    if (total > 0 && kinds.includes(kind)) total += 3;
    // Only a kind was asked for ("show me his research"): list that kind.
    if (total === 0 && mode === "any" && !topic.length && kinds.includes(kind)) total = 2;
    return total;
  };

  const hits: PageHit[] = [
    ...projects
      .filter((p) => p.isVisible !== false)
      .map((p) => ({
        id: p.id, kind: "project" as const, title: p.title, snippet: p.tagline || p.summary || "",
        href: `/projects/${p.slug || p.id}`, tags: p.tools ?? [],
        rank: score("project", p.title, `${p.tagline ?? ""} ${p.summary ?? ""} ${p.category ?? ""}`, `${(p.tools ?? []).join(" ")} ${p.description ?? ""} ${p.role ?? ""} ${p.association ?? ""}`),
      })),
    ...research.map((r) => ({
      id: r.id, kind: "research" as const, title: r.title, snippet: r.abstract?.slice(0, 160) || "",
      href: `/research/${r.slug}`, tags: r.tags ?? [],
      rank: score("research", r.title, `${r.abstract ?? ""} ${r.category ?? ""}`, (r.tags ?? []).join(" ")),
    })),
    ...articles.map((a) => ({
      id: a.id, kind: "blog" as const, title: a.title, snippet: a.excerpt || "",
      href: `/blog/${a.slug}`, tags: a.tags ?? [],
      rank: score("blog", a.title, a.excerpt ?? "", (a.tags ?? []).join(" ")),
    })),
    ...SECTIONS.map((p) => ({
      id: `page${p.href}`, kind: "page" as const, title: p.title, snippet: p.snippet, href: p.href, tags: [],
      // A main page ranks just below a strong title match, so "his projects" lists ventures first.
      rank: stems.some((w) => p.words.includes(w)) ? 4 : 0,
    })),
  ];

  // Drop weak matches (a word found once deep in a long description) when better ones exist.
  const top = Math.max(0, ...hits.map((h) => h.rank));
  const floor = mode === "any" ? Math.max(1, top * 0.4) : 1;
  return hits.filter((h) => h.rank >= floor).sort((a, b) => b.rank - a.rank).slice(0, limit);
}
