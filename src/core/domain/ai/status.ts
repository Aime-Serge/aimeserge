/**
 * Is the AI assistant able to write answers? Used by /api/v1/health.
 *
 * Sends Google a one-word test request with the configured key (a few tokens,
 * cached for 10 minutes) and reports a single word. The key itself is never
 * returned or logged.
 */
export type AIStatus =
  | "connected"      // the key works: answers are written by the AI
  | "key_missing"    // GEMINI_API_KEY isn't set for this deployment
  | "key_rejected"   // Google says the key is invalid
  | "no_access"      // the key is valid but can't use the model (API disabled, restrictions)
  | "quota_exceeded" // the key's free or paid quota is used up for now
  | "unavailable";   // Google couldn't be reached or returned an error

import { forgetGeminiModel, resolveGeminiModels } from "./model";

const TTL_MS = 10 * 60_000;
type Result = { status: AIStatus; detail?: string; model?: string };
let cached: { at: number; result: Result } | null = null;

/**
 * `detail` is Google's error code and a short reason (e.g. "400 FAILED_PRECONDITION:
 * User location is not supported"), so a problem can be diagnosed from the health
 * check. It never contains the key.
 */
export async function getAIStatus(): Promise<Result> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return { status: "key_missing" };
  if (cached && Date.now() - cached.at < (cached.result.status === "connected" ? TTL_MS : 60_000)) return cached.result;

  // GEMINI_BASE_URL is only for local testing against a stand-in server; leave it unset.
  const base = (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(/\/$/, "");
  // Same order as the assistant: the best model, then backups if it is busy or retired.
  const models = await resolveGeminiModels(apiKey);
  let first: Result | null = null;
  let status: AIStatus = "unavailable";
  let detail: string | undefined;
  let model = models[0];
  for (const candidate of models) {
    const check = await checkModel(base, candidate, apiKey);
    if (check.status === "connected") {
      status = "connected"; model = candidate;
      // Say when a backup is answering because the first choice is busy.
      detail = first ? `${first.model} busy (${first.detail}); using ${candidate}` : undefined;
      break;
    }
    first ??= { ...check, model: candidate };
    // Only "busy" or "retired" is worth trying another model for; a bad key fails for all.
    if (check.status !== "unavailable") break;
  }
  if (status !== "connected" && first) ({ status, detail, model } = first as Required<Result>);

  const result = { status, detail, model };
  cached = { at: Date.now(), result };
  return result;
}

/** Send one model a one-word test request. */
async function checkModel(base: string, model: string, apiKey: string): Promise<Result> {
  try {
    const res = await fetch(`${base}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Reply with: ok" }] }],
        generationConfig: { maxOutputTokens: 8, thinkingConfig: { thinkingBudget: 0 } },
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (res.ok) return { status: "connected" };
    const raw = await res.text().catch(() => "");
    let reason = "";
    try {
      const err = (JSON.parse(raw) as { error?: { status?: string; message?: string } }).error;
      reason = [err?.status, err?.message?.split(/\.\s|\n/)[0]].filter(Boolean).join(": ");
    } catch { /* not JSON */ }
    const detail = `${res.status}${reason ? ` ${reason}` : ""}`.replaceAll(apiKey, "[key]").slice(0, 160);
    const text = raw.toUpperCase();
    // The chosen model has been retired: pick again next time.
    if (res.status === 404) forgetGeminiModel();
    if (res.status === 429 || text.includes("RESOURCE_EXHAUSTED")) return { status: "quota_exceeded", detail };
    if (text.includes("API_KEY_INVALID") || text.includes("API KEY NOT VALID") || res.status === 401) return { status: "key_rejected", detail };
    if (res.status === 403 || text.includes("PERMISSION_DENIED") || text.includes("SERVICE_DISABLED")) return { status: "no_access", detail };
    if (res.status === 400 && text.includes("API KEY")) return { status: "key_rejected", detail };
    return { status: "unavailable", detail };
  } catch (e) {
    return { status: "unavailable", detail: e instanceof Error && e.name === "TimeoutError" ? "timed out after 8 s" : "network error" };
  }
}
