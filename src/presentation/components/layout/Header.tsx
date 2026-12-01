"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Menu, X, Terminal, Bot } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/infrastructure/security/headers";
import { openAssistant } from "@/presentation/components/features/assistantEvents";

const navItems = [
  { name: "Projects", href: "/projects" },
  { name: "Research", href: "/research" },
  { name: "Blog", href: "/blog" },
  { name: "Resume", href: "/resume" },
  // About sits next to Contact: the usual place, and the natural path from "who is this?" to "get in touch".
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Handle ESC key to close mobile menu
  useEffect(() => {
    function handleEscapeKey(event: KeyboardEvent) {
      if (event.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    }

    if (isMenuOpen) {
      document.addEventListener("keydown", handleEscapeKey);
      // Prevent body scroll when menu is open on mobile
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/50 bg-slate-950/70 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-6">
        {/* Logo */}
        <Link 
          href="/" 
          className="flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-lg"
          aria-label="Aime Serge UKOBIZABA, home"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-600/20 text-cyan-500 transition-colors group-hover:bg-cyan-600 group-hover:text-white">
            <Shield className="h-5 w-5" />
          </div>
          <span className="whitespace-nowrap text-lg font-bold tracking-tight text-white">
            Aime Serge<span className="hidden sm:inline text-slate-400 font-normal"> UKOBIZABA</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-6 xl:gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={cn(
                "text-sm font-medium transition-colors hover:text-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded px-1",
                pathname === item.href ? "text-cyan-400" : "text-slate-400"
              )}
            >
              {item.name}
            </Link>
          ))}
          {/* Utility slot, after the main links: an icon for keyboard users, out of the visitor's main path */}
          <Link
            href="/terminal"
            title="Terminal mode: browse the site by typing commands"
            aria-label="Terminal mode: browse the site by typing commands"
            aria-current={pathname === "/terminal" ? "page" : undefined}
            className={cn(
              "terminal-glow relative flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-600/20 text-cyan-400 transition-colors hover:bg-cyan-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500",
              pathname === "/terminal" && "bg-cyan-600 text-white"
            )}
          >
            <Terminal className="relative h-5 w-5" aria-hidden="true" />
          </Link>
        </nav>

        {/* Mobile Toggle */}
        <button
          className={cn(
            "lg:hidden p-2 rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500",
            isMenuOpen 
              ? "bg-cyan-600/20 text-cyan-400 border border-cyan-600/30" 
              : "text-slate-400 hover:text-white hover:bg-slate-900/50"
          )}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Nav - with smooth animation */}
      {isMenuOpen && (
        <nav 
          id="mobile-menu"
          aria-label="Mobile Navigation"
          className="relative z-40 lg:hidden animate-in duration-300 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md px-6 py-4 space-y-3"
        >
          {/* Search is the AI assistant: it answers and links to the matching pages. */}
          <button
            type="button"
            onClick={() => { setIsMenuOpen(false); openAssistant(); }}
            className="mb-4 flex w-full items-center gap-3 rounded-xl border border-cyan-500/30 bg-cyan-600/10 px-4 py-3 text-left text-sm font-medium text-cyan-300 transition hover:bg-cyan-600/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            <Bot className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              Ask or search with AI
              <span className="block text-xs font-normal text-slate-400">Projects, research, writing and how to get in touch</span>
            </span>
          </button>

          {/* Navigation items */}
          <div className="space-y-2 border-t border-slate-800/50 pt-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                aria-current={pathname === item.href ? "page" : undefined}
                className={cn(
                  "block px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500",
                  pathname === item.href 
                    ? "text-white bg-cyan-600/20 border border-cyan-600/30" 
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50 active:bg-slate-800"
                )}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </nav>
      )}

      {/* Overlay - close menu when clicked */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 lg:hidden z-30 bg-black/40 animate-fade-in duration-300"
          onClick={() => setIsMenuOpen(false)}
          role="presentation"
          aria-hidden="true"
        />
      )}
    </header>
  );
}
