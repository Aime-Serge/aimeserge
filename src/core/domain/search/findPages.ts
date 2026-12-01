import type { SearchResultType } from "@/types/search";
import {
  getAboutContent, getAchievements, getCertificates, getEducations, getExperiences,
  getProjects, getPublishedArticles, getSiteSettings,
} from "@/core/domain/portfolio/queries";
import { getResearch } from "@/core/domain/research/queries";

/**
 * The site's search index: everything the public pages show (database, or the
 * built-in copy while it is empty), plus Aime's own public profiles and live
 * project demos. Used by the AI assistant (the site's search) and /api/v1/search.
 * Plain matching, no AI call: free, fast and always available.
 */

/** One searchable thing: a page, or one of Aime's own external links. */
export type SiteDoc = {
  id: string;
  kind: SearchResultType;
  title: string;
  href: string;
  /** Shown under the link. */
  snippet: string;
  /** Strong signals: tagline, category, summary. */
  short: string;
  /** Everything else on the page, for matching and for the assistant's answer. */
  body: string;
  /** Words people use for this page ("cv", "who"). Count like the title; not shown. */
  keywords?: string;
};

export type PageHit = SiteDoc & { rank: number };

/**
 * "all": every word must appear (precise, for short keyword searches).
 * "any": the more words match, the higher the rank (for questions such as
 * "find his health projects").
 */
type Mode = "all" | "any";

// ─── Building the index ──────────────────────────────────────────────────

const clip = (s: string | undefined | null, n = 160) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1).trimEnd()}…` : t;
};
const year = (d?: string | null) => (d ? d.slice(0, 4) : "");
const hostOf = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return "another site"; }
};

let cached: { at: number; docs: Promise<SiteDoc[]> } | null = null;
const INDEX_TTL_MS = 60_000;

/** The index, rebuilt at most once a minute per server (content changes show within a minute). */
export function getSiteIndex(): Promise<SiteDoc[]> {
  if (!cached || Date.now() - cached.at > INDEX_TTL_MS) {
    const docs = buildSiteIndex();
    cached = { at: Date.now(), docs };
    docs.catch(() => { cached = null; });
  }
  return cached.docs;
}

export async function buildSiteIndex(): Promise<SiteDoc[]> {
  const [projects, research, articles, about, roles, schools, certificates, awards, settings] = await Promise.all([
    getProjects().catch(() => []),
    getResearch().catch(() => []),
    getPublishedArticles(50).catch(() => []),
    getAboutContent().catch(() => null),
    getExperiences().catch(() => []),
    getEducations().catch(() => []),
    getCertificates().catch(() => []),
    getAchievements().catch(() => []),
    getSiteSettings().catch(() => null),
  ]);

  const docs: SiteDoc[] = [];

  for (const p of projects.filter((x) => x.isVisible !== false)) {
    docs.push({
      id: `project:${p.id}`, kind: "project", title: p.title, href: `/projects/${p.slug || p.id}`,
      snippet: clip(p.tagline || p.summary),
      short: `${p.tagline ?? ""} ${p.summary ?? ""} ${p.category ?? ""} ${p.role ?? ""}`,
      body: `${p.description ?? ""} ${(p.features ?? []).join(". ")} ${(p.tools ?? []).join(", ")} ${p.association ?? ""} ${(p.contributors ?? []).join(", ")}`,
    });
    // A live demo or code link is Aime's own content too.
    if (p.url && /^https?:\/\//.test(p.url)) {
      docs.push({
        id: `link:${p.id}`, kind: "link", title: `${p.title}: live link`, href: p.url,
        snippet: `Opens ${p.title} on ${hostOf(p.url)}.`,
        short: `${p.title} demo prototype live site code`, body: "",
      });
    }
  }

  for (const r of research) {
    docs.push({
      id: `research:${r.id}`, kind: "research", title: r.title, href: `/research/${r.slug}`,
      snippet: clip(r.abstract),
      short: `${r.abstract ?? ""} ${r.category ?? ""} ${(r.tags ?? []).join(" ")}`,
      body: (r.content ?? []).map((s) => `${s.title}: ${s.content}`).join("\n"),
    });
  }

  for (const a of articles) {
    docs.push({
      id: `blog:${a.id}`, kind: "blog", title: a.title, href: `/blog/${a.slug}`,
      snippet: clip(a.excerpt),
      short: `${a.excerpt ?? ""} ${(a.tags ?? []).join(" ")}`,
      body: (a.bodyContent ?? []).map((b) => b.data?.text ?? "").join(" "),
    });
  }

  if (about) {
    docs.push({
      id: "page:about", kind: "page", title: "About", href: "/about",
      snippet: "Who Aime is, his story, what he believes and who he builds with.",
      keywords: "about who bio biography story background believe values photo person",
      short: `${about.intro.title} ${about.intro.lead}`,
      body: [
        ...about.story.paragraphs,
        ...about.beliefs.items.map((b) => `${b.title}: ${b.body}`),
        ...about.people.items.map((p) => `${p.name}: ${p.role}`),
      ].join("\n"),
    });
  }

  // The resume, one entry per section, so links jump straight to the right part of the page.
  const skills = (settings?.resume.skills ?? []).map((sk) => `${sk.name}: ${sk.tools}`).join("\n");
  docs.push(
    {
      id: "page:resume", kind: "page", title: "Resume", href: "/resume",
      snippet: "Experience, education, certificates, awards and skills. Download the CV.",
      keywords: "resume cv download skills tools", short: "", body: skills,
    },
    {
      id: "resume:experience", kind: "page", title: "Resume: experience", href: "/resume#experience-title",
      snippet: "Roles, ventures and volunteering, newest first.",
      keywords: "experience roles role jobs job career employment worked", short: "",
      body: roles.map((e) => `${e.title} at ${e.company?.name ?? ""} (${year(e.startDate)}–${e.endDate ? year(e.endDate) : "now"}): ${e.description ?? ""}`).join("\n"),
    },
    {
      id: "resume:education", kind: "page", title: "Resume: education", href: "/resume#edu-title",
      snippet: "Schools and programmes.",
      keywords: "education school study studied studies degree diploma university", short: "",
      body: schools.map((e) => `${e.degree}${e.fieldOfStudy ? `, ${e.fieldOfStudy}` : ""} at ${e.institution?.name ?? ""}${e.grade ? ` (grade ${e.grade})` : ""}: ${e.description ?? ""}`).join("\n"),
    },
    {
      id: "resume:certificates", kind: "page", title: "Resume: certificates", href: "/resume#certs-title",
      snippet: "Certificates and badges, each linked to the issuer.",
      keywords: "certificates certificate certifications badges courses", short: "",
      body: certificates.map((c) => `${c.name}, ${c.provider} (${c.issueDate}): ${c.description ?? ""}`).join("\n"),
    },
    {
      id: "resume:awards", kind: "page", title: "Resume: awards", href: "/resume#achievements-title",
      snippet: "Prizes and recognition.",
      keywords: "awards award achievements prizes recognition hackathons hackathon", short: "",
      body: awards.map((a) => `${a.title}${a.issuer ? `, ${a.issuer}` : ""}`).join("\n"),
    },
  );

  if (settings) {
    docs.push({
      id: "page:research", kind: "page", title: "Research", href: "/research",
      snippet: "Studies and papers on the risks facing communities, people and organisations.",
      keywords: "research papers publications",
      short: settings.research.focus.map((f) => f.title).join(" "),
      body: [...settings.research.focus.map((f) => `${f.title}: ${f.body}`), ...settings.research.steps.map((s) => `${s.title}: ${s.body}`)].join("\n"),
    });
    docs.push({
      id: "page:contact", kind: "page", title: "Contact", href: "/contact",
      snippet: `Hire, partner, invest or collaborate. ${settings.contact.responseTime}`,
      keywords: "contact email reach hire hiring partner invest collaborate message touch", short: "",
      body: `Email ${settings.contact.email}. Based in ${settings.contact.location}. ${settings.contact.responseTime}`,
    });
    const profiles: Array<[string, string]> = [
      ["LinkedIn", settings.social.linkedin], ["GitHub", settings.social.github],
      ["X (Twitter)", settings.social.x], ["Instagram", settings.social.instagram],
    ];
    for (const [name, url] of profiles) {
      if (!url) continue;
      docs.push({
        id: `link:${name}`, kind: "link", title: `Aime on ${name}`, href: url,
        snippet: `Aime's ${name} profile.`,
        keywords: `${name.toLowerCase()} profile social ${name === "GitHub" ? "code repositories" : ""} ${name.startsWith("X") ? "twitter" : ""}`,
        short: "",
        body: "",
      });
    }
  }

  docs.push(
    { id: "page:projects", kind: "page", title: "Projects & ventures", href: "/projects", snippet: "Every venture and project, with the problem it solves.", keywords: "projects project ventures venture startups startup portfolio products product", short: "", body: "" },
    { id: "page:blog", kind: "page", title: "Blog", href: "/blog", snippet: "Articles and short posts in plain language.", keywords: "blog articles article posts post writing", short: "", body: "" },
  );
  return docs;
}

// ─── Matching ────────────────────────────────────────────────────────────

// Words that say nothing about which page is wanted.
const STOP = new Set(
  ("a an and are about any can could did do does find for from get give go has have he her him his how i is it its me "
    + "more my of on or please search see show so tell the their them there this to was what when where which why will "
    + "with you your aime serge ukobizaba aime's also some all one other look looking in at by as be we us our into "
    + "than then that these those was were been being am if but not no yes up out over under just very really list "
    + "know need want would should like work works working worked doing done currently now right today recent latest").split(" "),
);

// Words that mean the same thing here, so "clinic" finds health and "farming" finds SokoTrust.
const SYNONYMS: string[][] = [
  ["health", "clinic", "medical", "hospital", "patient", "care", "referral", "ubuzima", "santé", "sante"],
  ["business", "shop", "trader", "merchant", "retail", "sme", "commerce", "sales", "fintech", "finance", "money", "payment", "lending", "credit", "momo"],
  ["agriculture", "agritech", "farm", "farmer", "farming", "crop", "harvest", "bean", "cooperative", "food"],
  ["security", "cyber", "cybersecurity", "phishing", "privacy", "safety", "safe", "protect", "fraud"],
  ["climate", "weather", "rain", "rainfall", "temperature", "environment", "warming"],
  ["ai", "artificial", "machine", "ml", "model", "agent", "agentic", "llm", "gemini", "intelligence"],
  ["education", "school", "study", "studied", "studie", "learning", "teaching", "student", "learner", "training", "degree", "diploma"],
  ["resume", "cv", "experience", "career", "job", "role"],
  ["certificate", "certification", "badge", "course", "qualification"],
  ["award", "prize", "hackathon", "winner", "recognition"],
  ["contact", "email", "reach", "touch", "message", "hire", "hiring"],
  ["transport", "mobility", "bus", "transit"],
  ["marketplace", "ecommerce", "e-commerce", "store", "delivery", "logistics", "electronics"],
  ["twitter", "x"],
];

// Words that point to a kind of page ("health projects" means projects about health).
const KIND_WORDS: Record<"project" | "research" | "blog", string[]> = {
  project: ["project", "venture", "startup", "product", "portfolio", "built", "build", "building", "founded", "company", "companie"],
  research: ["research", "paper", "publication"],
  blog: ["blog", "article", "post", "writing"],
};
const KIND_SET = new Set(Object.values(KIND_WORDS).flat());

// Words that only point to a main page: matched against page keywords, never against project text.
const NAV_ONLY = new Set(["who", "bio", "biography", "story", "background", "cv", "resume", "download", "contact", "email",
  "reach", "touch", "hire", "hiring", "message", "linkedin", "github", "instagram", "twitter", "profile", "social"]);

/** Plural and singular match each other ("projects" finds "project"). */
const stem = (w: string) => (w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

function wordsOf(query: string): string[] {
  return query
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

/** A query word with the words that mean the same; the word itself first. */
function expand(word: string): string[] {
  const group = SYNONYMS.find((g) => g.some((s) => stem(s) === word));
  return group ? Array.from(new Set([word, ...group.map(stem)])) : [word];
}

// Short words must match whole words ("ai" shouldn't match "said", "x" nothing but X).
const contains = (text: string, w: string) =>
  w.length > 3 ? text.includes(w) : new RegExp(`(^|[^\\p{L}\\p{N}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^\\p{L}\\p{N}]|$)`, "u").test(text);

/** How many content words a question has: "tell me more" has none. */
export function topicWordCount(query: string): number {
  return wordsOf(query).filter((w) => !KIND_SET.has(w)).length;
}

export async function findPages(query: string, { limit = 5, mode = "any" as Mode } = {}): Promise<PageHit[]> {
  const words = wordsOf(query);
  if (!words.length) return [];
  const kinds = (Object.keys(KIND_WORDS) as Array<keyof typeof KIND_WORDS>).filter((k) => words.some((w) => KIND_WORDS[k].includes(w)));
  const topic = mode === "all" ? words : words.filter((w) => !KIND_SET.has(w));
  const groups = topic.map(expand);

  const docs = await getSiteIndex();

  const scored: PageHit[] = docs.map((d) => {
    const t = `${d.title} ${d.keywords ?? ""}`.toLowerCase(), s = d.short.toLowerCase(), b = d.body.toLowerCase();
    let total = 0;
    for (const alts of groups) {
      // The exact word counts fully; a word that means the same counts half.
      let best = 0;
      alts.forEach((w, i) => {
        const hit = contains(t, w) ? 5 : NAV_ONLY.has(w) ? 0 : contains(s, w) ? 3 : contains(b, w) ? 1 : 0;
        best = Math.max(best, hit * (i === 0 ? 1 : 0.5));
      });
      if (!best && mode === "all") return { ...d, rank: 0 };
      total += best;
    }
    const kind = d.kind as (typeof kinds)[number];
    if (total > 0 && kinds.includes(kind)) total += 3;
    // Only a kind was asked for ("show me his research"): list that kind and its main page.
    if (!topic.length && mode === "any") {
      if (kinds.includes(kind)) total = 3;
      if (d.kind === "page" && kinds.some((k) => (d.keywords ?? "").includes(k))) total = 4;
    }
    // External links rank below pages on the site.
    if (d.kind === "link") total *= 0.6;
    return { ...d, rank: Math.round(total * 10) / 10 };
  });

  // Drop weak matches (a word found once deep in a long text) when better ones exist.
  const top = Math.max(0, ...scored.map((h) => h.rank));
  const floor = mode === "any" ? Math.max(1, top * 0.55) : 0.1;
  const seen = new Set<string>();
  return scored
    .filter((h) => h.rank >= floor)
    .sort((a, b) => b.rank - a.rank)
    .filter((h) => (seen.has(h.href) ? false : (seen.add(h.href), true)))
    .slice(0, limit);
}
