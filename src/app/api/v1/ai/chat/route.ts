import { assembleAIContext, getSystemPrompt } from "@/core/domain/ai/queries";
import { topicWordCount, type PageHit } from "@/core/domain/search/findPages";
import { ASSISTANT_MODEL } from "@/core/domain/ai/status";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText } from "ai";
import { z } from "zod";
import { rateLimit } from "@/infrastructure/security/rateLimit";
import { redactPII } from "@/infrastructure/security/piiFilter";
import { NextRequest, NextResponse } from "next/server";

/**
 * The site's AI assistant, and its search.
 *
 * Replies are a stream of JSON lines, so the visitor sees results at once:
 *   {"type":"pages","pages":[…]}   the matching pages, sent first
 *   {"type":"text","delta":"…"}    the written answer, as it is generated
 *   {"type":"done","ai":true}      end (ai:false = answered from search only)
 * If the AI can't answer (no key, outage, quota), the visitor still gets the
 * matching pages with a short note, never an empty reply.
 */
export const maxDuration = 60;

// Visitors may only send user/assistant turns. Allowing "system" or "tool"
// roles from the browser lets anyone inject instructions into the model.
const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
  id: z.string().max(100).optional(),
});

// Keep only the last 20 turns: enough context, bounded cost per request.
const chatPayloadSchema = z.object({
  messages: z.array(chatMessageSchema).min(1).max(40).transform((m) => m.slice(-20)),
});

type Page = { title: string; href: string; type: PageHit["kind"]; snippet: string };
const toPages = (hits: PageHit[]): Page[] => hits.map((h) => ({ title: h.title, href: h.href, type: h.kind, snippet: h.snippet }));

const FALLBACK_PAGES: Page[] = [
  { title: "Projects & ventures", href: "/projects", type: "page", snippet: "Every venture and project, with the problem it solves." },
  { title: "Contact", href: "/contact", type: "page", snippet: "Hire, partner, invest or collaborate: send a message." },
];

/** What the visitor sees when the AI isn't available: an honest note above the matching pages. */
function fallbackAnswer(found: boolean): string {
  return found
    ? "Here's what I found on the site:"
    : "I couldn't find that on this site. Try other words, browse the projects, or ask Aime directly through the contact page.";
}

export async function POST(req: NextRequest) {
  if (!req.headers.get("content-type")?.includes("application/json")) {
    return NextResponse.json({ error: "Invalid Content-Type. Expected application/json" }, { status: 400 });
  }

  const clientIP = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";
  if (!(await rateLimit.check(15, 60_000, `chat:${clientIP}`)).success) {
    return NextResponse.json({ error: "You're asking quickly. Please wait a moment and try again." }, { status: 429 });
  }

  const payload = chatPayloadSchema.safeParse(await req.json().catch(() => null));
  if (!payload.success) {
    return NextResponse.json({ error: "Invalid request format" }, { status: 400 });
  }
  const messages = payload.data.messages;

  // Search with the latest question, personal details removed. A follow-up with
  // no topic of its own ("tell me more", "and the second one?") keeps the earlier one.
  const userTurns = messages.filter((m) => m.role === "user").map((m) => redactPII(m.content));
  const latest = userTurns[userTurns.length - 1] ?? "";
  const searchQuery = topicWordCount(latest) < 2 && userTurns.length > 1 ? `${userTurns[userTurns.length - 2]} ${latest}` : latest;

  let pages: Page[] = [];
  let context = "No question yet. Greet the visitor in one short sentence.";
  try {
    const assembled = await assembleAIContext(searchQuery);
    context = assembled.context;
    pages = toPages(assembled.pages);
  } catch (e) {
    console.error("Assistant context failed:", e instanceof Error ? e.message : e);
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (obj: unknown) => controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
      send({ type: "pages", pages });

      let wrote = false;
      if (apiKey) {
        try {
          // GEMINI_BASE_URL is only for local testing against a stand-in server; leave it unset.
          const google = createGoogleGenerativeAI({ apiKey, ...(process.env.GEMINI_BASE_URL ? { baseURL: process.env.GEMINI_BASE_URL } : {}) });
          const result = streamText({
            model: google(ASSISTANT_MODEL),
            system: getSystemPrompt(context),
            messages: messages.map((m) => ({ role: m.role, content: m.content })),
            maxOutputTokens: 800,
            // One retry: if the AI is down, the visitor gets the search results quickly instead.
            maxRetries: 1,
            abortSignal: req.signal,
            onError: () => {}, // handled below: errors surface while reading the stream
          });
          for await (const delta of result.textStream) {
            if (!delta) continue;
            wrote = true;
            send({ type: "text", delta });
          }
        } catch (e) {
          if (req.signal.aborted) return controller.close();
          console.error("Assistant model failed, answering with search results only:", e instanceof Error ? e.message : e);
        }
      } else {
        console.error("Assistant: GEMINI_API_KEY is not set, answering with search results only.");
      }

      if (!wrote) {
        send({ type: "text", delta: fallbackAnswer(pages.length > 0) });
        if (!pages.length) send({ type: "pages", pages: FALLBACK_PAGES });
      }
      send({ type: "done", ai: wrote });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}
