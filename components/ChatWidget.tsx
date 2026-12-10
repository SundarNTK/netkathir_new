"use client";

import { useEffect, useRef, useState } from "react";

type Action = { label: string; href: string };
type Msg = { role: "user" | "assistant"; content: string; actions?: Action[] };

const KEY = "nk-chat";
const GREETING: Msg = {
  role: "assistant",
  content: "Hi! I'm NT Nova, Netkathir's AI assistant. Ask me about our AI, software, cloud or product services, or how to start a project with us.",
};
const SUGGESTIONS = ["What services do you offer?", "Tell me about GoByt", "How do I start a project?", "Where are your offices?"];

/** turns bare URLs, emails and site paths into links (the reply is plain text) */
function linkify(text: string) {
  const parts = text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+|\/(?:contact|services|products|projects|blogs|about)\b)/g);
  return parts.map((p, i) => {
    if (/^https?:\/\//.test(p)) return <a key={i} href={p} target="_blank" rel="noreferrer" className="underline">{p}</a>;
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(p)) return <a key={i} href={`mailto:${p}`} className="underline">{p}</a>;
    // a path is a link only when it does not continue a word or another path (no look-behind: older iPhones cannot read it)
    if (/^\/(contact|services|products|projects|blogs|about)$/.test(p) && !/[\w/]$/.test(parts[i - 1] ?? "")) return <a key={i} href={p} className="font-semibold underline">{p}</a>;
    return p;
  });
}

/** The NT Nova mascot, shown whole on its transparent background. */
function Nova({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/nova-128.webp" srcSet="/nova-128.webp 1x, /nova-256.webp 2x" alt="" aria-hidden draggable={false} decoding="async" className={`nk-nova ${className}`} />
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // at the foot of the page the launcher steps up, so the footer's legal links stay clickable
  const [lifted, setLifted] = useState(false);
  useEffect(() => {
    const check = () => {
      const row = document.querySelector("[data-legal]");
      setLifted(!!row && row.getBoundingClientRect().top < window.innerHeight);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const abort = useRef<AbortController | null>(null);

  // the full-screen menu should not sit under the launcher
  useEffect(() => {
    const onMenu = (e: Event) => setMenuOpen(Boolean((e as CustomEvent<boolean>).detail));
    window.addEventListener("nk:menu", onMenu);
    return () => window.removeEventListener("nk:menu", onMenu);
  }, []);

  // restore this tab's conversation; show a one-time teaser bubble
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (Array.isArray(saved) && saved.length) {
        // a conversation saved before the rename still opens with the old greeting: show the current one
        if (saved[0]?.role === "assistant" && /^Hi! I.m /.test(saved[0].content)) saved[0] = GREETING;
        setMsgs(saved);
      }
    } catch {}
    if (sessionStorage.getItem(KEY + "-teased")) return;
    const t = setTimeout(() => {
      setTeaser(true);
      sessionStorage.setItem(KEY + "-teased", "1");
    }, 9000);
    return () => clearTimeout(t);
  }, []);

  // the teaser hides itself after 5 seconds; nobody has to close it
  useEffect(() => {
    if (!teaser) return;
    const t = setTimeout(() => setTeaser(false), 5000);
    return () => clearTimeout(t);
  }, [teaser]);

  useEffect(() => {
    sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30)));
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  useEffect(() => {
    if (open) {
      setTeaser(false);
      setTimeout(() => field.current?.focus(), 250);
    }
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    abort.current = new AbortController();
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // the greeting is UI only; the API wants the conversation to start with the visitor
        body: JSON.stringify({ messages: history.filter((m, i) => !(i === 0 && m.content === GREETING.content)).map(({ role, content }) => ({ role, content })) }),
        signal: abort.current.signal,
      });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "Something went wrong. Please try again.");
      }
      // smart FAQ: the full answer + buttons arrive at once; reveal it with a short typing effect
      if (res.headers.get("content-type")?.includes("application/json")) {
        const j: { reply?: string; actions?: Action[] } = await res.json();
        const full = j.reply || "Sorry, I didn't get that. Could you rephrase?";
        await new Promise((r) => setTimeout(r, 350));
        const step = Math.max(2, Math.ceil(full.length / 45));
        for (let k = step; k < full.length; k += step) {
          if (abort.current?.signal.aborted) return;
          const part = full.slice(0, k);
          setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: part }]);
          await new Promise((r) => setTimeout(r, 16));
        }
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: full, actions: j.actions ?? [] }]);
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: acc }]);
      }
      if (!acc) setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: "Sorry, I didn't get a reply. Please try again." }]);
    } catch (e) {
      if ((e as Error).name !== "AbortError")
        setMsgs((m) => [...m.slice(0, -1), { role: "assistant", content: e instanceof Error ? e.message : "Something went wrong." }]);
    } finally {
      setBusy(false);
      abort.current = null;
    }
  }

  function reset() {
    abort.current?.abort();
    setMsgs([GREETING]);
    setBusy(false);
  }

  const onlyGreeting = msgs.length === 1;

  return (
    <div className={`nk-chat pointer-events-none fixed right-3 z-[80] flex w-[min(24rem,calc(100vw-1.5rem))] flex-col items-end gap-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:right-6 sm:bottom-6 transition-[translate] duration-300 ${lifted && !open ? "sm:-translate-y-12" : ""} ${open ? "top-[5.75rem] max-sm:max-h-none sm:top-auto sm:max-h-[calc(100svh-6.5rem)]" : ""} ${menuOpen ? "max-lg:hidden" : ""}`}>
      {/* panel */}
      <div
        role="dialog"
        aria-label="Chat with NT Nova"
        aria-hidden={!open}
        className={`chat-panel flex min-h-0 w-full flex-col overflow-hidden rounded-[1.5rem] border border-white/80 bg-white/95 shadow-[0_40px_90px_-30px_rgba(10,60,30,0.55)] backdrop-blur-xl ${
          open ? "is-open pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <div className="relative flex shrink-0 items-center gap-3 overflow-x-hidden bg-gradient-to-br from-[#0f3d22] via-[#15803d] to-[#22c55e] px-4 py-3 text-white">
          <span aria-hidden className="chat-sheen" />
          <span className="relative h-14 w-14 shrink-0 rounded-full shadow-[0_8px_18px_-8px_rgba(0,0,0,0.5)] ring-2 ring-white/80">
            <span aria-hidden className="nk-face block h-full w-full rounded-full" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#15803d] bg-[#86efac]" />
          </span>
          <div className="relative min-w-0 flex-1">
            <p className="font-semibold leading-tight">NT Nova</p>
            <p className="text-xs text-white/75">Online · replies instantly</p>
          </div>
          <button onClick={reset} title="New chat" className="relative grid h-8 w-8 place-items-center rounded-full hover:bg-white/15">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8M3 3v5h5" /></svg>
          </button>
          <button onClick={() => setOpen(false)} aria-label="Close chat" className="relative grid h-8 w-8 place-items-center rounded-full hover:bg-white/15">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-4 w-4"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        <div ref={list} className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[linear-gradient(180deg,#f6faf7,#ffffff)] px-4 py-4" data-lenis-prevent>
          {msgs.map((m, i) => (
            <div key={i} className="chat-msg">
              <div className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              {m.role !== "user" && <span aria-hidden className="nk-face mb-0.5 h-10 w-10 shrink-0 rounded-full ring-1 ring-[#14532d]/15" />}
              <div
                className={`min-w-0 ${m.role === "user" ? "max-w-[85%]" : "max-w-[calc(100%-3rem)]"} whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[0.9rem] leading-relaxed ${
                  m.role === "user"
                    ? "rounded-br-md bg-gradient-to-br from-[#15803d] to-[#16a34a] text-white shadow-[0_8px_20px_-12px_rgba(21,128,61,0.9)]"
                    : "rounded-bl-md border border-[#14532d]/8 bg-white text-[#10231a] shadow-sm"
                }`}
              >
                {m.content ? linkify(m.content) : (
                  <span className="flex gap-1 py-1" aria-label="Typing">
                    <i className="chat-dot" />
                    <i className="chat-dot" style={{ animationDelay: "0.15s" }} />
                    <i className="chat-dot" style={{ animationDelay: "0.3s" }} />
                  </span>
                )}
              </div>
            </div>
              {m.actions && m.actions.length > 0 && (
                <div className="chat-actions mt-2 flex flex-wrap gap-1.5 pl-12">
                  {m.actions.map((a, k) => {
                    const ext = /^(https?:|tel:|mailto:)/.test(a.href);
                    return (
                      <a
                        key={a.href + k}
                        href={a.href}
                        {...(ext && a.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                        style={{ animationDelay: `${k * 70}ms` }}
                        className={`chat-act inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition hover:-translate-y-0.5 ${
                          k === 0 ? "bg-[#15803d] text-white shadow-[0_8px_18px_-10px_rgba(21,128,61,0.9)] hover:bg-[#166534]" : "border border-[#15803d]/25 bg-white text-[#15803d] hover:bg-[#f0fdf4]"
                        }`}
                      >
                        {a.label}
                        <span aria-hidden>{ext ? "↗" : "→"}</span>
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          {onlyGreeting && (
            <div className="flex flex-wrap gap-2 pl-12 pt-1">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full border border-[#15803d]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#15803d] transition hover:-translate-y-0.5 hover:bg-[#15803d] hover:text-white">
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2 border-t border-[#14532d]/8 bg-white p-3"
        >
          <textarea
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder="Type your question…"
            className="max-h-28 min-h-[2.75rem] flex-1 resize-none rounded-xl border border-[#14532d]/15 bg-[#f7faf8] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#16a34a] focus:bg-white"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            aria-label="Send"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#15803d] to-[#22c55e] text-white shadow-[0_10px_24px_-12px_rgba(21,128,61,0.9)] transition hover:brightness-110 disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z" /></svg>
          </button>
        </form>
        <p className="bg-white pb-2 text-center text-[0.65rem] text-[#6b8577]">NT Nova is an AI assistant · for quotes, use the <a href="/contact" className="underline">contact form</a></p>
      </div>

      {/* teaser bubble, with a close button */}
      {teaser && !open && (
        <div className="chat-teaser pointer-events-auto relative hidden max-w-[16rem] sm:block">
          <button onClick={() => setOpen(true)} className="flex w-full flex-col items-start gap-[0.15rem] rounded-2xl rounded-br-md border border-white bg-white px-4 py-3 text-left text-sm text-[#10231a] shadow-[0_20px_50px_-20px_rgba(10,60,30,0.5)]">
            <span className="chat-teaser-line">Hi, I&apos;m NT Nova!</span>
            <span className="chat-teaser-line chat-teaser-line2">Questions about AI, software or our products?</span>
            <span className="chat-teaser-ask">Ask me <span aria-hidden>→</span></span>
          </button>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={(e) => {
              e.stopPropagation();
              setTeaser(false);
            }}
            className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-sm leading-none text-[#10231a] shadow-[0_6px_16px_-6px_rgba(10,60,30,0.6)] ring-1 ring-black/10 transition hover:bg-[#f0fdf4] hover:text-[#15803d]"
          >
            ×
          </button>
        </div>
      )}

      {/* launcher */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Ask NT Nova"}
        aria-expanded={open}
        className={`chat-launcher nk-launch pointer-events-auto group relative h-[3.75rem] w-[3.75rem] shrink-0 ${open ? "max-sm:hidden" : ""}`}
      >
        {!open && (
          <span aria-hidden className="nk-label">
            <span className="nk-label-shine" />
            <span className="nk-label-text">
              {"Ask NT Nova".split("").map((ch, i) => (
                <span key={i} className="nk-label-ch" style={{ animationDelay: `${0.85 + i * 0.045}s` }}>{ch === " " ? "\u00A0" : ch}</span>
              ))}
            </span>
          </span>
        )}
        {!open && <span aria-hidden className="nk-ripple" />}
        {!open && <span aria-hidden className="nk-ripple nk-ripple2" />}
        <span className={`nk-orb ${open ? "" : "nk-orb--bare"}`}>
          <Nova className={`nk-ico nk-nova-launch absolute transition-all duration-300 ${open ? "rotate-90 scale-50 opacity-0" : "opacity-100"}`} />
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={`absolute h-6 w-6 transition-all duration-300 ${open ? "opacity-100" : "-rotate-90 scale-50 opacity-0"}`}>
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </span>
        {!open && <span aria-hidden className="nk-online" />}
      </button>    </div>
  );
}
