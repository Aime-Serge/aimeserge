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
let cached: { at: number; model: Promise<string> } | null = null;

const baseUrl = () => (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(/\/$/, "");

type ListedModel = { name: string; supportedGenerationMethods?: string[] };

/** Version number in a model name: "gemini-3-flash" → 3, "gemini-2.5-flash" → 2.5. */
const version = (name: string) => Number(name.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] ?? 0);

/**
 * Rank: stable Flash first, then Flash previews, then Flash-Lite, then Pro.
 * Image, audio, live, embedding and experimental models are never chosen.
 */
export function pickModel(models: ListedModel[]): string | null {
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
  return usable[0] ?? null;
}

async function listAndPick(apiKey: string): Promise<string> {
  try {
    const res = await fetch(`${baseUrl()}/models?pageSize=200`, {
      headers: { "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    });
    if (!res.ok) return FALLBACK_MODEL;
    const data = (await res.json()) as { models?: ListedModel[] };
    return pickModel(data.models ?? []) ?? FALLBACK_MODEL;
  } catch {
    return FALLBACK_MODEL;
  }
}

/** The model name to use with this key (checked with Google at most once an hour per server). */
export function resolveGeminiModel(apiKey: string): Promise<string> {
  const forced = process.env.GEMINI_MODEL?.trim();
  if (forced) return Promise.resolve(forced);
  if (!cached || Date.now() - cached.at > TTL_MS) {
    cached = { at: Date.now(), model: listAndPick(apiKey) };
  }
  return cached.model;
}

/** Forget the chosen model (e.g. after Google says it no longer exists), so the next call asks again. */
export function forgetGeminiModel() {
  cached = null;
}
