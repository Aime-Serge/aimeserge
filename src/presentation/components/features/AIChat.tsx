"use client";

import Link from "next/link";
import { type FormEvent, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight, Bot, Check, Copy, ExternalLink, Maximize2, Mic, MicOff, Minimize2, RotateCcw, Send, Square,
  Trash2, Volume2, VolumeX, X,
} from "lucide-react";
import { cn } from "@/infrastructure/security/headers";
import { OPEN_ASSISTANT_EVENT } from "./assistantEvents";

/*
 * The site's AI assistant and search.
 * Matching pages arrive first, then the written answer streams in (see /api/v1/ai/chat).
 * The conversation is kept for this browser tab, so it survives page changes and reloads.
 */

type PageLink = { title: string; href: string; type: string; snippet: string };
type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  pages?: PageLink[];
  /** "streaming" while the answer arrives; "error" when it couldn't be answered. */
  status?: "streaming" | "done" | "error";
};

const STORAGE_KEY = "aimeserge:assistant:v1";
const PAGE_TYPE_LABEL: Record<string, string> = { project: "Project", research: "Research", blog: "Article", page: "Page", link: "External link" };

const STARTERS = [
  "What is Aime building right now?",
  "Find his health projects",
  "What does his research show?",
  "How can I work with Aime?",
];

const QUICK_LINKS = [
  { label: "Projects", href: "/projects" },
  { label: "Research", href: "/research" },
  { label: "Resume", href: "/resume" },
  { label: "Contact", href: "/contact" },
];

// ─── Web Speech API (voice input and read-aloud) ─────────────────────────
interface SpeechRecognitionResultEvent extends Event {
  results: { [i: number]: { [j: number]: { transcript: string } } };
}
interface SpeechRecognitionLike extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: () => void;
  onend: () => void;
  onresult: (event: SpeechRecognitionResultEvent) => void;
  onerror: ((event: Event & { error?: string }) => void) | null;
  start: () => void;
  stop: () => void;
}
type WindowWithSpeech = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

// ─── Answer formatting: paragraphs, "- " bullets, **bold**, links ────────
// Built from React elements only (no raw HTML), so an answer can't inject markup.
// Links are allowed only to pages on this site or to links the search returned.

const INTERNAL = /^\/(projects|research|blog|about|resume|contact|terminal)(\/[\w-]+)?\/?(#[\w-]+)?$/;

function inline(text: string, allowed: Set<string>, close: () => void, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  // [label](href) | **bold** | /internal/path | https://link
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|(\/(?:projects|research|blog|about|resume|contact|terminal)(?:\/[\w-]+)?)|(https?:\/\/[^\s)]+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let n = 0;
  const link = (href: string, label: string) => {
    const key = `${keyBase}-${n++}`;
    const clean = href.replace(/[.,;:!?]+$/, "");
    if (INTERNAL.test(clean)) {
      return <Link key={key} href={clean} onClick={close} className="font-medium text-cyan-300 underline decoration-cyan-500/40 underline-offset-2 hover:decoration-cyan-300">{label}</Link>;
    }
    if (allowed.has(clean)) {
      return <a key={key} href={clean} target="_blank" rel="noopener noreferrer" className="font-medium text-cyan-300 underline decoration-cyan-500/40 underline-offset-2 hover:decoration-cyan-300">{label}</a>;
    }
    return <span key={key}>{label}</span>;
  };
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] && m[2]) out.push(link(m[2], m[1]));
    else if (m[3]) out.push(<strong key={`${keyBase}-${n++}`} className="font-semibold text-white">{m[3]}</strong>);
    else if (m[4]) out.push(link(m[4], m[4]));
    else if (m[5]) out.push(link(m[5], m[5].replace(/^https?:\/\/(www\.)?/, "")));
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function RichText({ text, pages, close }: { text: string; pages?: PageLink[]; close: () => void }) {
  const allowed = new Set((pages ?? []).map((p) => p.href));
  const blocks: ReactNode[] = [];
  let bullets: string[] = [];
  const flush = (key: string) => {
    if (!bullets.length) return;
    blocks.push(
      <ul key={key} className="my-1.5 list-disc space-y-1 pl-5 marker:text-cyan-500">
        {bullets.map((b, i) => <li key={i}>{inline(b, allowed, close, `${key}-${i}`)}</li>)}
      </ul>,
    );
    bullets = [];
  };
  text.split("\n").forEach((raw, i) => {
    const line = raw.trim();
    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) return void bullets.push(bullet[1]);
    flush(`ul-${i}`);
    if (line) blocks.push(<p key={`p-${i}`} className="my-1 first:mt-0 last:mb-0">{inline(line.replace(/^#+\s*/, ""), allowed, close, `p-${i}`)}</p>);
  });
  flush("ul-end");
  return <div className="leading-relaxed">{blocks}</div>;
}

/** Next questions, based on what the last answer linked to. */
function followUps(last?: Message): string[] {
  if (!last || last.role !== "assistant" || last.status !== "done") return [];
  const pages = last.pages ?? [];
  const project = pages.find((p) => p.type === "project");
  const research = pages.find((p) => p.type === "research");
  const out: string[] = [];
  if (project) out.push(`Tell me more about ${project.title}`);
  if (research) out.push("What did the research find?");
  if (project && !research) out.push(`What problem does ${project.title} solve?`);
  if (!pages.some((p) => p.href === "/contact")) out.push("How can I work with Aime?");
  return out.slice(0, 3);
}

const newId = () => `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export default function AIChat({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [readAloud, setReadAloud] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  // Saving starts only after the saved conversation has been read, so it is never overwritten by the empty start.
  const [restored, setRestored] = useState(false);

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const messagesRef = useRef<Message[]>([]);
  messagesRef.current = messages;

  // Restore this tab's conversation (an unfinished answer is dropped).
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]") as Message[];
      if (Array.isArray(saved)) setMessages(saved.filter((m) => m.status !== "streaming").slice(-30));
    } catch { /* storage blocked: start fresh */ }
    setRestored(true);
    const w = window as WindowWithSpeech;
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.filter((m) => m.status !== "streaming").slice(-30)));
    } catch { /* storage full or blocked: the chat still works */ }
  }, [messages, restored]);

  // Open from the header, the phone menu or the keyboard shortcut.
  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_ASSISTANT_EVENT, open);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, open);
  }, []);

  // Focus the box when opened; give focus back to the button when closed.
  const wasOpen = useRef(isOpen);
  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 120);
    else if (wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  // Esc closes; on phones the page behind doesn't scroll while the chat is open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", onKey);
    const small = window.matchMedia("(max-width: 639px)").matches;
    const before = document.body.style.overflow;
    if (small) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      if (small) document.body.style.overflow = before;
    };
  }, [isOpen]);

  // Grow the box with the question, up to four lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 112)}px`;
  }, [input]);

  const close = useCallback(() => setIsOpen(false), []);

  const speak = useCallback((text: string) => {
    if (!readAloud || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\*\*|\[|\]\([^)]*\)/g, ""));
    const voices = window.speechSynthesis.getVoices();
    u.voice = voices.find((v) => v.lang.startsWith("en") && /google|natural/i.test(v.name)) || voices.find((v) => v.lang.startsWith("en")) || null;
    window.speechSynthesis.speak(u);
  }, [readAloud]);

  const update = (id: string, patch: (m: Message) => Partial<Message>) =>
    setMessages((all) => all.map((m) => (m.id === id ? { ...m, ...patch(m) } : m)));

  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text || isLoading) return;
    const user: Message = { id: newId(), role: "user", content: text };
    const answer: Message = { id: newId(), role: "assistant", content: "", pages: [], status: "streaming" };
    const history = [...messagesRef.current.filter((m) => m.status !== "error"), user];
    setMessages([...messagesRef.current, user, answer]);
    setInput("");
    setIsLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let finalText = "";
    let finished = false;
    let pageCount = 0;
    try {
      const res = await fetch("/api/v1/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history
            .filter((m) => m.content.trim())
            .slice(-20)
            .map(({ role, content }) => ({ role, content: content.slice(0, 4000) })),
        }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null) as { error?: string } | null;
        throw new Error(data?.error || "Sorry, I couldn't answer just now.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as { type: string; pages?: PageLink[]; delta?: string };
          if (event.type === "pages") { pageCount = event.pages?.length ?? 0; update(answer.id, () => ({ pages: event.pages ?? [] })); }
          if (event.type === "done") finished = true;
          if (event.type === "text" && event.delta) {
            finalText += event.delta;
            update(answer.id, (m) => ({ content: m.content + event.delta }));
          }
        }
      }
      if (!finished && !finalText) {
        // The reply was cut off before any answer arrived (e.g. the server's time limit).
        update(answer.id, () => (pageCount
          ? { status: "done", content: "That took too long, so here are the pages that match:" }
          : { status: "error", content: "That took too long. Please try again." }));
      } else {
        update(answer.id, () => ({ status: "done" }));
        speak(finalText);
      }
    } catch (err) {
      if (controller.signal.aborted) {
        update(answer.id, (m) => ({ status: "done", content: m.content || "Stopped." }));
      } else {
        update(answer.id, () => ({
          status: "error",
          content: err instanceof Error && err.message !== "Failed to fetch" ? err.message : "I couldn't reach the server. Check your connection and try again.",
        }));
      }
    } finally {
      abortRef.current = null;
      setIsLoading(false);
    }
  }, [isLoading, speak]);

  const stop = () => abortRef.current?.abort();

  const retry = (errorId: string) => {
    const i = messages.findIndex((m) => m.id === errorId);
    const question = [...messages.slice(0, i)].reverse().find((m) => m.role === "user");
    if (!question) return;
    setMessages((all) => all.filter((m) => m.id !== errorId && m.id !== question.id));
    messagesRef.current = messagesRef.current.filter((m) => m.id !== errorId && m.id !== question.id);
    void send(question.content);
  };

  const clear = () => {
    stop();
    setMessages([]);
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    inputRef.current?.focus();
  };

  const copy = async (m: Message) => {
    try {
      await navigator.clipboard.writeText(m.content + (m.pages?.length ? "\n\n" + m.pages.map((p) => `${p.title}: ${p.href.startsWith("/") ? window.location.origin + p.href : p.href}`).join("\n") : ""));
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch { /* clipboard blocked */ }
  };

  const toggleListening = () => {
    if (isListening) return recognitionRef.current?.stop();
    const w = window as WindowWithSpeech;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) return;
    const rec = new Recognition();
    rec.lang = navigator.language || "en-US";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onstart = () => setIsListening(true);
    rec.onend = () => setIsListening(false);
    rec.onerror = () => setIsListening(false);
    rec.onresult = (e) => {
      const heard = e.results[0]?.[0]?.transcript ?? "";
      if (heard.trim()) void send(heard);
    };
    recognitionRef.current = rec;
    rec.start();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const last = messages[messages.length - 1];
  const suggestions = isLoading ? [] : followUps(last);

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Ask or search with the AI assistant"
        aria-expanded={isOpen}
        aria-controls="ai-assistant"
        title="Ask or search (Ctrl K)"
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-600 text-white shadow-lg transition-all duration-300 hover:bg-cyan-500 hover:shadow-[0_0_20px_rgba(8,145,178,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950",
          isOpen ? "pointer-events-none scale-0 opacity-0" : "scale-100 opacity-100",
        )}
      >
        <Bot className="h-6 w-6" aria-hidden="true" />
      </button>

      <section
        id="ai-assistant"
        role="dialog"
        aria-label="AI assistant: ask or search"
        aria-hidden={!isOpen}
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden border-slate-800 bg-slate-950/95 shadow-2xl backdrop-blur-xl transition-all duration-300",
          // Phones: full screen. Larger screens: a panel in the corner, or a larger window when expanded.
          "inset-0 sm:inset-auto sm:bottom-6 sm:right-6 sm:rounded-2xl sm:border",
          expanded
            ? "sm:h-[min(760px,calc(100dvh-6.5rem))] sm:w-[min(720px,calc(100vw-3rem))]"
            : "sm:h-[min(600px,calc(100dvh-3rem))] sm:w-[420px]",
          isOpen ? "translate-y-0 opacity-100" : "pointer-events-none invisible translate-y-8 opacity-0",
        )}
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/80 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white">Ask or search</h2>
              <p className="truncate text-[11px] text-slate-500">Answers only from Aime&apos;s website and links</p>
            </div>
          </div>
          <div className="flex items-center gap-0.5">
            <button type="button" onClick={() => setReadAloud((v) => !v)} aria-pressed={readAloud}
              aria-label={readAloud ? "Stop reading answers aloud" : "Read answers aloud"} title={readAloud ? "Reading aloud: on" : "Read answers aloud"}
              className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white">
              {readAloud ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            {messages.length > 0 && (
              <button type="button" onClick={clear} aria-label="Start a new conversation" title="New conversation"
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-amber-400">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button type="button" onClick={() => setExpanded((v) => !v)} aria-label={expanded ? "Make the window smaller" : "Make the window larger"}
              title={expanded ? "Smaller" : "Larger"} className="hidden rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white sm:block">
              {expanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
            <button type="button" onClick={close} aria-label="Close the assistant" title="Close (Esc)"
              className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Conversation */}
        <div role="log" aria-live="polite" aria-relevant="additions text" className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          {messages.length === 0 && (
            <div className="flex min-h-full flex-col justify-center text-center">
              <Bot className="mx-auto mb-3 h-10 w-10 text-cyan-500/40" aria-hidden="true" />
              <p className="text-sm text-slate-300">Ask a question or search the site.</p>
              <p className="mt-1 text-xs text-slate-500">I answer from Aime&apos;s own work and link you to the pages.</p>
              <div className="mx-auto mt-5 grid w-full max-w-sm gap-2">
                {STARTERS.map((s) => (
                  <button key={s} type="button" onClick={() => void send(s)}
                    className="rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2 text-left text-xs text-slate-300 transition hover:border-cyan-500/50 hover:bg-slate-800 hover:text-cyan-300">
                    {s}
                  </button>
                ))}
              </div>
              <nav aria-label="Go straight to" className="mt-5 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-slate-500">
                {QUICK_LINKS.map((l) => (
                  <Link key={l.href} href={l.href} onClick={close} className="hover:text-cyan-300">{l.label}</Link>
                ))}
              </nav>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={cn("mb-4 flex w-full", m.role === "user" ? "justify-end" : "justify-start")}>
              {m.role === "user" ? (
                <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-cyan-600 px-4 py-2.5 text-sm text-white shadow-sm">{m.content}</p>
              ) : (
                <div className={cn(
                  "group w-full min-w-0 rounded-2xl rounded-bl-sm border px-4 py-3 text-sm shadow-sm",
                  m.status === "error" ? "border-amber-500/30 bg-amber-500/5 text-amber-100" : "border-slate-700 bg-slate-800 text-slate-200",
                )}>
                  {m.content ? (
                    <RichText text={m.content} pages={m.pages} close={close} />
                  ) : (
                    <span className="flex items-center gap-1.5 py-1" aria-label="Searching">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:0.15s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:0.3s]" />
                      <span className="ml-1 text-xs text-slate-400">{m.pages?.length ? "Writing an answer…" : "Searching the site…"}</span>
                    </span>
                  )}

                  {m.pages && m.pages.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-slate-700 pt-3" aria-label="Pages that match">
                      {m.pages.map((p) => {
                        const external = !p.href.startsWith("/");
                        const body = (
                          <>
                            <span className="min-w-0 flex-1">
                              <span className="block text-[10px] uppercase tracking-wider text-cyan-500">{PAGE_TYPE_LABEL[p.type] ?? "Page"}</span>
                              <span className="block truncate font-medium text-white group-hover/link:text-cyan-300">{p.title}</span>
                              {p.snippet && <span className="line-clamp-2 text-xs text-slate-400">{p.snippet}</span>}
                            </span>
                            {external
                              ? <ExternalLink className="mt-4 h-3.5 w-3.5 shrink-0 text-slate-500 group-hover/link:text-cyan-400" aria-hidden="true" />
                              : <ArrowRight className="mt-4 h-3.5 w-3.5 shrink-0 text-slate-500 group-hover/link:text-cyan-400" aria-hidden="true" />}
                          </>
                        );
                        const cls = "group/link flex items-start gap-2 rounded-lg bg-slate-900/60 px-3 py-2 transition hover:bg-slate-900";
                        return (
                          <li key={p.href}>
                            {external
                              ? <a href={p.href} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a>
                              : <Link href={p.href} onClick={close} className={cls}>{body}</Link>}
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {m.status === "error" && (
                    <button type="button" onClick={() => retry(m.id)} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700">
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Try again
                    </button>
                  )}
                  {m.status === "done" && m.content && (
                    <div className="mt-2 flex justify-end opacity-70 transition group-hover:opacity-100">
                      <button type="button" onClick={() => void copy(m)} aria-label="Copy this answer"
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-700 hover:text-white">
                        {copiedId === m.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedId === m.id ? "Copied" : "Copy"}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}

          {suggestions.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-2" aria-label="Suggested questions">
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => void send(s)}
                  className="rounded-full border border-slate-700 bg-slate-900/60 px-3 py-1.5 text-xs text-slate-300 transition hover:border-cyan-500/50 hover:text-cyan-300">
                  {s}
                </button>
              ))}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Question box */}
        <form onSubmit={onSubmit} className="border-t border-slate-800 bg-slate-900/80 p-3">
          <div className="flex items-end gap-2">
            {speechSupported && (
              <button type="button" onClick={toggleListening} aria-pressed={isListening}
                aria-label={isListening ? "Stop listening" : "Ask by voice"} title={isListening ? "Listening… tap to stop" : "Ask by voice"}
                className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition",
                  isListening ? "animate-pulse bg-red-500 text-white" : "bg-slate-800 text-slate-400 hover:text-white")}>
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
            )}
            <label htmlFor="ai-assistant-input" className="sr-only">Ask a question or search the site</label>
            <textarea
              id="ai-assistant-input"
              ref={inputRef}
              rows={1}
              value={input}
              maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                // Enter sends; Shift+Enter starts a new line.
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              placeholder={isListening ? "Listening…" : "Ask or search, e.g. health projects"}
              className="max-h-28 min-h-10 flex-1 resize-none rounded-2xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-500"
            />
            {isLoading ? (
              <button type="button" onClick={stop} aria-label="Stop the answer" title="Stop"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-white transition hover:bg-slate-600">
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button type="submit" disabled={!input.trim()} aria-label="Send" title="Send (Enter)"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-white transition hover:bg-cyan-500 disabled:opacity-40">
                <Send className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-2 text-center text-[10px] text-slate-600">
            Answers come only from this site. Check details on the linked pages. <span className="hidden sm:inline">Ctrl K opens this anywhere.</span>
          </p>
        </form>
      </section>
    </>
  );
}
