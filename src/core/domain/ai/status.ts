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

/** The model the assistant uses (keep in step with /api/v1/ai/chat). */
export const ASSISTANT_MODEL = "gemini-2.5-flash";

const TTL_MS = 10 * 60_000;
let cached: { at: number; status: AIStatus } | null = null;

export async function getAIStatus(): Promise<AIStatus> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) return "key_missing";
  if (cached && Date.now() - cached.at < TTL_MS) return cached.status;

  // GEMINI_BASE_URL is only for local testing against a stand-in server; leave it unset.
  const base = (process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta").replace(/\/$/, "");
  let status: AIStatus;
  try {
    const res = await fetch(`${base}/models/${ASSISTANT_MODEL}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Reply with: ok" }] }],
        generationConfig: { maxOutputTokens: 8, thinkingConfig: { thinkingBudget: 0 } },
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (res.ok) status = "connected";
    else {
      const text = (await res.text().catch(() => "")).toUpperCase();
      if (res.status === 429 || text.includes("RESOURCE_EXHAUSTED")) status = "quota_exceeded";
      else if (text.includes("API_KEY_INVALID") || text.includes("API KEY NOT VALID") || res.status === 401) status = "key_rejected";
      else if (res.status === 403 || text.includes("PERMISSION_DENIED") || text.includes("SERVICE_DISABLED")) status = "no_access";
      else if (res.status === 400 && text.includes("API KEY")) status = "key_rejected";
      else status = "unavailable";
    }
  } catch {
    status = "unavailable";
  }
  cached = { at: Date.now(), status };
  return status;
}
