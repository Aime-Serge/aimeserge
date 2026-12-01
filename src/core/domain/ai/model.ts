/**
 * Which Gemini model to use. Google retires models over time (gemini-2.5-flash
 * stopped working for this site's key in December 2026), so instead of a fixed
 * name the site asks Google which models the key can use and picks the newest
 * stable "Flash" model. Set GEMINI_MODEL to force a specific one.
 * Shared by the site assistant, its health check and the CV import.
 */

/** Used when Google's model list can't be read: Google's alias for its current Flash model. */
export const FALLBACK_MODEL = "gemini-flash-latest";

const TTL_MS = 60 * 60_000;
let cached: { at: number; models: Promise<string[]> } | null = null;

const baseUrl = () => (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(/\/$/, "");

type ListedModel = { name: string; supportedGenerationMethods?: string[] };

/** Version number in a model name: "gemini-3-flash" → 3, "gemini-2.5-flash" → 2.5. */
const version = (name: string) => Number(name.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] ?? 0);

/**
 * Rank: stable Flash first, then Flash previews, then Flash-Lite, then Pro.
 * Image, audio, live, embedding and experimental models are never chosen.
 */
export function pickModel(models: ListedModel[]): string | null {
  return rankModels(models)[0] ?? null;
}

/** Models of the same family ("gemini-3-flash" and "gemini-3-flash-001") share a key. */
const family = (n: string) => n.replace(/-\d{3}$/, "").replace(/-preview.*$/, "").replace(/-\d{2}-\d{2}$/, "");

/** Usable models, best first, one per family: the first is used, the others are backups when it is busy. */
export function rankModels(models: ListedModel[]): string[] {
  const usable = models
    .filter((m) => m.supportedGenerationMethods?.includes("generateContent"))
    .map((m) => m.name.replace(/^models\//, ""))
    .filter((n) => /^gemini-\d/.test(n) && !/(image|tts|audio|live|embedding|exp|robotics|computer|learnlm|vision|native)/.test(n));

  const tier = (n: string) => {
    const flash = /-flash/.test(n), lite = /-lite/.test(n), preview = /preview/.test(n), dated = /-\d{3}$|\d{2}-\d{2}/.test(n);
    if (flash && !lite && !preview) return dated ? 1 : 0;
    if (flash && !lite) return 2;
    if (flash && lite && !preview) return 3;
    if (/-pro/.test(n) && !preview) return 4;
    return 5;
  };
  usable.sort((a, b) => tier(a) - tier(b) || version(b) - version(a) || a.length - b.length);
  const seen = new Set<string>();
  return usable.filter((n) => (seen.has(family(n)) ? false : (seen.add(family(n)), true)));
}

async function listAndRank(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(`${baseUrl()}/models?pageSize=200`, {
      headers: { "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) return [FALLBACK_MODEL];
    const data = (await res.json()) as { models?: ListedModel[] };
    const ranked = rankModels(data.models ?? []);
    return ranked.length ? ranked : [FALLBACK_MODEL];
  } catch {
    return [FALLBACK_MODEL];
  }
}

/**
 * Models to try with this key, best first (checked with Google at most once an
 * hour per server). Up to `max`: the first is used, the rest are backups for when
 * it is busy. GEMINI_MODEL, if set, comes first.
 */
export async function resolveGeminiModels(apiKey: string, max = 3): Promise<string[]> {
  if (!cached || Date.now() - cached.at > TTL_MS) {
    const models = listAndRank(apiKey);
    cached = { at: Date.now(), models };
  }
  const forced = process.env.GEMINI_MODEL?.trim();
  const list = await cached.models;
  return Array.from(new Set([...(forced ? [forced] : []), ...list])).slice(0, max);
}

/** The model to use with this key. */
export async function resolveGeminiModel(apiKey: string): Promise<string> {
  return (await resolveGeminiModels(apiKey, 1))[0] ?? FALLBACK_MODEL;
}

/** Forget the chosen model (e.g. after Google says it no longer exists), so the next call asks again. */
export function forgetGeminiModel() {
  cached = null;
}
