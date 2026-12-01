"use client";

import { Bot, X, Send, Mic, MicOff, Volume2, VolumeX, History, Home, Trash2, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { OPEN_ASSISTANT_EVENT } from './assistantEvents';
import { type FormEvent, useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { cn } from '@/infrastructure/security/headers';
import { useRouter } from 'next/navigation';

type PageLink = { title: string; href: string; type: string; snippet: string };
const PAGE_TYPE_LABEL: Record<string, string> = { project: "Project", research: "Research", blog: "Article", page: "Page" };

const SUGGESTIONS = [
  "Find his health projects",
  "What is Aime building right now?",
  "What problems does his research solve?",
  "How do I get in touch?"
];

const FOLLOW_UP_SUGGESTIONS: Record<string, string[]> = {
  "projects": ["Tell me about INEZA AI", "What does DukaAI do?", "Go to projects page"],
  "security": ["How does Aime keep people's data safe?", "Show me his security certificates", "Go to resume"],
  "cloud": ["What is his climate research about?", "Which tools does he use?", "Show me the research page"],
  "contact": ["What is your LinkedIn?", "Send me to the contact form"],
};

// Web Speech API Types
interface SpeechRecognitionEvent extends Event {
  results: {
    [key: number]: {
      [key: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: () => void;
  onend: () => void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: ((event: Event & { error?: string }) => void) | null;
  start: () => void;
  stop: () => void;
}

interface WindowWithSpeech extends Window {
  SpeechRecognition?: new () => SpeechRecognition;
  webkitSpeechRecognition?: new () => SpeechRecognition;
  webkitAudioContext?: typeof AudioContext;
}

/**
 * Voice Visualizer Component
 * Provides real-time haptic/visual feedback during voice input and processing.
 */
function VoiceVisualizer({ isActive, isProcessing }: { isActive: boolean; isProcessing?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isActive || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let audioContext: AudioContext;
    let analyser: AnalyserNode;
    let dataArray: Uint8Array<ArrayBuffer>;

    const startAudio = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const AudioContextClass = window.AudioContext || (window as WindowWithSpeech).webkitAudioContext;
        if (!AudioContextClass) return;
        
        audioContext = new AudioContextClass();
        analyser = audioContext.createAnalyser();
        const source = audioContext.createMediaStreamSource(stream);
        source.connect(analyser);
        analyser.fftSize = 64;
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength) as Uint8Array<ArrayBuffer>;

        const draw = () => {
          animationRef.current = requestAnimationFrame(draw);
          analyser.getByteFrequencyData(dataArray);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          const barWidth = (canvas.width / bufferLength) * 2.5;
          let barHeight;
          let x = 0;

          for (let i = 0; i < bufferLength; i++) {
            barHeight = dataArray[i] / 2;
            if (isProcessing) {
              const pulse = Math.sin(Date.now() / 100) * 10 + 20;
              barHeight = pulse;
              ctx.fillStyle = `rgba(16, 185, 129, ${barHeight / 50})`;
            } else {
              ctx.fillStyle = `rgba(6, 182, 212, ${barHeight / 100})`;
            }
            ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
            x += barWidth + 1;
          }
        };
        draw();
      } catch (err) {
        console.error("Visualizer audio access denied:", err);
      }
    };

    startAudio();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (audioContext) audioContext.close();
    };
  }, [isActive, isProcessing]);

  return <canvas ref={canvasRef} width="100" height="30" className={cn("opacity-80 transition-opacity", isProcessing ? "animate-pulse" : "")} />;
}

interface ConversationWindow {
  id: string;
  messages: Array<{ role: string; content: string }>;
  title: string;
  timestamp: number;
}

export default function AIChat({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastFollowUps, setLastFollowUps] = useState<string[]>([]);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [conversationHistory, setConversationHistory] = useState<ConversationWindow[]>([]);
  const [currentWindowId, setCurrentWindowId] = useState<string>('main');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Voice input uses the browser's built-in speech recognition (free; no server upload).
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const [speechSupported, setSpeechSupported] = useState(false);
  useEffect(() => {
    const w = window as WindowWithSpeech;
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);
  const chatRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Chat state management
  const [messages, setMessages] = useState<Array<{ 
    id?: string; 
    role: string; 
    content: string;
    pages?: PageLink[];
    toolInvocations?: Array<{ toolCallId: string; toolName: string; state: string }>;
  }>>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  // Keep the latest messages in a ref so voice callbacks never send a stale history.
  const messagesRef = useRef(messages);
  useEffect(() => { messagesRef.current = messages; }, [messages]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage(input);
  };

  // Single entry point for typed questions, voice and suggestion buttons.
  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage = { id: `msg-${Date.now()}`, role: 'user', content: text.trim() };
    setIsLoading(true);
    const newMessages = [...messagesRef.current, userMessage];
    setMessages(newMessages);
    setInput('');
    
    try {
      const response = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Send only the recent turns the server accepts (user/assistant, last 20).
        body: JSON.stringify({
          messages: newMessages
            .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content.trim())
            .slice(-20)
            .map(({ role, content }) => ({ role, content: content.slice(0, 4000) })),
        })
      });
      
      const data = await response.json().catch(() => null) as { text?: string; pages?: PageLink[]; error?: string } | null;
      const reply = response.ok && data?.text
        ? data.text
        : data?.error || "Sorry, I couldn't answer just now. Please try again, or use the contact page.";
      const assistantMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: reply,
        pages: response.ok ? data?.pages ?? [] : [],
      };
      setMessages([...newMessages, assistantMessage]);
      if (response.ok) handleAssistantMessage(reply);
    } catch (err) {
      console.error("Chat error:", err);
      setMessages([...newMessages, {
        id: `msg-${Date.now() + 1}`,
        role: 'assistant',
        content: "I couldn't reach the server. Check your connection and try again.",
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Focus Trap & Keyboard Nav
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
      
      if (e.key === 'Tab') {
        const focusable = chatRef.current?.querySelectorAll('button, input, [tabindex="0"]');
        if (!focusable) return;
        const first = focusable[0] as HTMLElement;
        const last = focusable[focusable.length - 1] as HTMLElement;

        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Audio Feedback Cues
  const playCue = (type: 'start' | 'stop' | 'success') => {
    const frequencies = { start: 440, stop: 330, success: 550 };
    const AudioContextClass = window.AudioContext || (window as unknown as WindowWithSpeech).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.frequency.setValueAtTime(frequencies[type], ctx.currentTime);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  };

  // Open from the header, the phone menu or the keyboard shortcut.
  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_ASSISTANT_EVENT, open);
    return () => window.removeEventListener(OPEN_ASSISTANT_EVENT, open);
  }, []);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 150);
  }, [isOpen]);

  // Fix hydration mismatch
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const playTTS = useCallback((text: string) => {
    if (!isSpeaking || typeof window === 'undefined') return;
    try {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      // Try to find a nice English voice
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Google')) || 
                        voices.find(v => v.lang.startsWith('en')) ||
                        voices[0];
      
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('TTS Playback error:', err);
    }
  }, [isSpeaking]);

  const handleAssistantMessage = useCallback((content: string) => {
    if (isSpeaking && content) {
      void playTTS(content);
    }

    // Dynamic Navigation detection (simple regex as tool call might be hidden in stream metadata but content can imply)
    if (content.toLowerCase().includes("navigating to /contact")) router.push('/contact');
    if (content.toLowerCase().includes("navigating to /projects")) router.push('/projects');
    if (content.toLowerCase().includes("navigating to /resume")) router.push('/resume');

    const lowerContent = content.toLowerCase();
    let foundFollowUps: string[] = [];
    if (lowerContent.includes("project")) foundFollowUps = FOLLOW_UP_SUGGESTIONS.projects;
    else if (lowerContent.includes("security") || lowerContent.includes("protect")) foundFollowUps = FOLLOW_UP_SUGGESTIONS.security;
    else if (lowerContent.includes("cloud") || lowerContent.includes("aws") || lowerContent.includes("gcp")) foundFollowUps = FOLLOW_UP_SUGGESTIONS.cloud;
    else if (lowerContent.includes("contact") || lowerContent.includes("reach")) foundFollowUps = FOLLOW_UP_SUGGESTIONS.contact;

    setLastFollowUps(foundFollowUps.slice(0, 3));
  }, [isSpeaking, playTTS, router]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const clearChat = () => {
    if (messages.length > 0 && currentWindowId === 'main') {
      const newWindow: ConversationWindow = {
        id: `window-${Date.now()}`,
        messages: [...messages],
        title: messages[0]?.content?.substring(0, 40) + '...' || 'Untitled Chat',
        timestamp: Date.now(),
      };
      setConversationHistory(prev => [newWindow, ...prev].slice(0, 10));
    }
    setMessages([]);
    setInput('');
    setLastFollowUps([]);
  };

  const toggleListening = useCallback(() => {
    if (isListening) {
      recognitionRef.current?.stop();
      return;
    }
    const w = window as WindowWithSpeech;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) return;

    const rec = new Recognition();
    rec.lang = navigator.language || 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    rec.onstart = () => {
      setIsListening(true);
      setVoiceTranscript('');
      playCue('start');
    };
    rec.onend = () => {
      setIsListening(false);
      playCue('stop');
    };
    rec.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      setIsListening(false);
    };
    rec.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript?.trim();
      if (!text) return;
      setVoiceTranscript(text);
      playCue('success');
      void sendMessage(text);
      setTimeout(() => setVoiceTranscript(''), 3000);
    };
    recognitionRef.current = rec;
    rec.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListening]);

  const handleSuggestionClick = (suggestion: string) => {
    void sendMessage(suggestion);
  };

  return (
    <>
      {isMounted && (
        <>
          <button
            onClick={() => setIsOpen(true)}
            aria-label="Ask or search with the AI assistant"
            className={cn(
              "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-600 text-white shadow-lg transition-all duration-300 hover:bg-cyan-500 hover:shadow-[0_0_20px_rgba(8,145,178,0.5)] focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-slate-950",
              isOpen ? "scale-0 opacity-0 pointer-events-none" : "scale-100 opacity-100"
            )}
          >
            <Bot className="h-6 w-6" />
          </button>

          <div
            role="dialog"
            ref={chatRef}
            aria-label="Chat with the AI assistant"
            className={cn(
              "fixed bottom-6 right-6 z-50 flex h-[min(550px,calc(100dvh-3rem))] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/95 shadow-2xl backdrop-blur-xl transition-all duration-300",
              isOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0"
            )}
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-400">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Ask or search</h3>
                  <p className="text-[11px] text-slate-500">AI assistant · searches projects, research and writing</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsSpeaking(!isSpeaking)}
                  className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                  title={isSpeaking ? "Mute AI" : "Unmute AI"}
                >
                  {isSpeaking ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                <button
                  onClick={clearChat}
                  className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-amber-400"
                  title="Start a new conversation"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close the assistant"
                  className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 scrollbar-thin scrollbar-track-slate-900 scrollbar-thumb-slate-700">
              {messages.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
                  <Bot className="mb-3 h-10 w-10 opacity-30" />
                  <p className="text-sm mb-6">Ask a question or search the site.<br/>I answer from Aime&apos;s own work and link you to the pages.</p>
                  <div className="grid grid-cols-1 gap-2 w-full max-w-[280px]">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => handleSuggestionClick(s)}
                        className="rounded-xl border border-slate-800 bg-slate-900/50 px-3 py-2 text-xs text-slate-300 transition hover:border-cyan-500/50 hover:bg-slate-800 hover:text-cyan-400 text-left"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "mb-4 flex w-full animate-in fade-in slide-in-from-bottom-2",
                    // Answers with page links use the full width so the links fit.
                    m.pages?.length ? "max-w-full" : "max-w-[85%]",
                    m.role === 'user' ? "ml-auto justify-end" : "mr-auto justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "min-w-0 rounded-2xl px-4 py-2.5 text-sm shadow-sm",
                      m.pages?.length && "w-full",
                      m.role === 'user'
                        ? "bg-cyan-600 text-white rounded-br-sm"
                        : "bg-slate-800 text-slate-200 rounded-bl-sm border border-slate-700"
                    )}
                  >
                    <span className="whitespace-pre-wrap">{m.content}</span>
                    {m.role === 'assistant' && m.pages && m.pages.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-slate-700 pt-3" aria-label="Pages that match">
                        {m.pages.map((p) => (
                          <li key={p.href}>
                            <Link
                              href={p.href}
                              onClick={() => setIsOpen(false)}
                              className="group flex items-start gap-2 rounded-lg bg-slate-900/60 px-3 py-2 transition hover:bg-slate-900"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block text-[10px] uppercase tracking-wider text-cyan-500">{PAGE_TYPE_LABEL[p.type] ?? "Page"}</span>
                                <span className="block truncate font-medium text-white group-hover:text-cyan-300">{p.title}</span>
                                {p.snippet && <span className="line-clamp-2 text-xs text-slate-400">{p.snippet}</span>}
                              </span>
                              <ArrowRight className="mt-4 h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-cyan-400" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {m.toolInvocations?.map((tool) => (
                      <div key={tool.toolCallId} className="mt-2 border-t border-slate-700 pt-2 text-xs text-cyan-400">
                        {tool.state === 'result' ? "Found it" : "Looking that up…"}
                        {tool.state === 'result' && <span className="text-emerald-400 ml-1">✓</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              {isLoading && messages[messages.length - 1]?.role === 'user' && (
                <div className="mb-4 flex w-full max-w-[85%] justify-start animate-in fade-in">
                  <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-cyan-500/30 bg-slate-800/50 px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400"></span>
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:0.2s]"></span>
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="bg-slate-900/50 px-4 py-1 border-t border-slate-800/50">
              <p className="text-[9px] text-slate-600 text-center uppercase tracking-tighter">
                Responsible AI: Responses are grounded and filtered for PII.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="border-t border-slate-800 bg-slate-900/80 p-3 space-y-2">
              <div className="relative flex items-center gap-2">
                {speechSupported && (
                <button
                  type="button"
                  onClick={toggleListening}
                  aria-label={isListening ? "Stop voice input" : "Ask by voice"}
                  aria-pressed={isListening}
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition",
                    isListening ? "bg-red-500 text-white animate-pulse" : "bg-slate-800 text-slate-400 hover:text-white"
                  )}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                )}
                <div className="relative flex-1 flex items-center">
                  <input
                    ref={inputRef}
                    aria-label="Ask a question or search the site"
                    value={input}
                    onChange={handleInputChange}
                    placeholder={isListening ? "Listening…" : "Ask or search, e.g. health projects"}
                    className="w-full rounded-full border border-slate-700 bg-slate-800 py-2.5 pl-4 pr-12 text-sm text-white placeholder-slate-400 outline-none focus:border-cyan-500"
                    disabled={isLoading}
                  />
                  {(isListening || isLoading) && (
                    <div className="absolute right-12 pr-2">
                      <VoiceVisualizer isActive={isListening || isLoading} isProcessing={isLoading} />
                    </div>
                  )}
                  <button
                    type="submit"
                    aria-label="Send"
                    disabled={isLoading || !input?.trim()}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-cyan-600 text-white hover:bg-cyan-500 transition disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </>
      )}
    </>
  );
}
