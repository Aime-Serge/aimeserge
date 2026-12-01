"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Toaster } from "react-hot-toast";
import { Bot } from "lucide-react";
import { OPEN_ASSISTANT_EVENT, openAssistant } from "@/presentation/components/features/assistantEvents";

// The chat (≈550 lines, speech + audio code) is downloaded only after the
// visitor opens it, not on every page view.
const AIChat = dynamic(() => import("@/presentation/components/features/AIChat"), {
  ssr: false,
  loading: () => null,
});

/** True when the visitor is typing somewhere, so "/" types a slash instead of opening the assistant. */
const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const [chatRequested, setChatRequested] = useState(false);

  // The assistant is the site's search: open it with Ctrl+K / ⌘K or "/",
  // or from any button that calls openAssistant().
  useEffect(() => {
    const request = () => setChatRequested(true);
    const onKey = (e: KeyboardEvent) => {
      const shortcut = ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !isTyping(e.target));
      if (!shortcut) return;
      e.preventDefault();
      openAssistant();
    };
    window.addEventListener(OPEN_ASSISTANT_EVENT, request);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_ASSISTANT_EVENT, request);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="contents">
      <Toaster position="top-right" />
      {children}
      {chatRequested ? (
        <AIChat defaultOpen />
      ) : (
        <button
          type="button"
          onClick={() => setChatRequested(true)}
          onMouseEnter={() => import("@/presentation/components/features/AIChat")}
          onFocus={() => import("@/presentation/components/features/AIChat")}
          aria-label="Ask or search with the AI assistant"
          title="Ask or search (Ctrl K)"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-600 text-white shadow-lg transition hover:bg-cyan-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          <Bot className="h-6 w-6" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
