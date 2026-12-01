import { assembleAIContext, getSystemPrompt } from "@/core/domain/ai/queries";
import type { PageHit } from "@/core/domain/search/findPages";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { z } from "zod";
import { rateLimit } from "@/infrastructure/security/rateLimit";
import { redactPII } from "@/infrastructure/security/piiFilter";
import { NextRequest, NextResponse } from "next/server";

/**
 * The site's AI assistant, and its search: every question also finds the
 * matching pages, which are returned as links under the answer.
 * If the AI can't answer (no key, outage, quota), the visitor still gets
 * those links, never an empty reply.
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

/** What the visitor sees when the AI isn't available: an honest note and the matching pages. */
function fallbackAnswer(pages: Page[]): string {
  return pages.length
    ? "Here's what I found on the site:"
    : "I couldn't find that on the site. You can browse the projects or research, or ask Aime directly through the contact page.";
}

const FALLBACK_PAGES: Page[] = [
  { title: "Projects & ventures", href: "/projects", type: "page", snippet: "Every venture and project, with the problem it solves." },
  { title: "Contact", href: "/contact", type: "page", snippet: "Hire, partner, invest or collaborate: send a message." },
];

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

  // Search with the visitor's latest question, with personal details removed.
  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");
  const userQuery = redactPII(lastUserMessage?.content || "");

  let pages: Page[] = [];
  let context = "No question yet. Greet the visitor in one short sentence.";
  try {
    const assembled = await assembleAIContext(userQuery);
    context = assembled.context;
    pages = toPages(assembled.pages);
  } catch (e) {
    console.error("Assistant context failed:", e instanceof Error ? e.message : e);
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  if (!apiKey) {
    console.error("Assistant: GEMINI_API_KEY is not set, answering with search results only.");
    return NextResponse.json({ text: fallbackAnswer(pages), pages: pages.length ? pages : FALLBACK_PAGES, ai: false });
  }

  try {
    const google = createGoogleGenerativeAI({ apiKey });
    const { text } = await generateText({
      model: google("gemini-2.5-flash"),
      system: getSystemPrompt(context),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      maxOutputTokens: 800,
    });
    const answer = text.trim();
    if (!answer) throw new Error("empty answer");
    return NextResponse.json({ text: answer, pages, ai: true });
  } catch (e) {
    console.error("Assistant model failed, answering with search results only:", e instanceof Error ? e.message : e);
    return NextResponse.json({ text: fallbackAnswer(pages), pages: pages.length ? pages : FALLBACK_PAGES, ai: false });
  }
}
