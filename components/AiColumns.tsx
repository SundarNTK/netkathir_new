"use client";

import { type ReactNode, useRef, useState } from "react";
import AiExplorer, { ART, HUES } from "@/components/AiExplorer";

/** short names for the picker; anything not listed shows its full name */
const SHORT: Record<string, string> = {
  "AI & Machine Learning Solutions": "Machine Learning",
  "Enterprise AI Chatbots & Virtual Assistants": "AI Chatbots",
  "Retrieval-Augmented Generation (RAG) Solutions": "RAG Solutions",
  "LLM Integration & Fine-Tuning": "LLM Integration",
  "AI Workflow & Process Automation": "Automation",
  "Intelligent Business Analytics with AI": "AI Analytics",
  "AI Agent Development": "AI Agents",
};

/**
 * The two columns of the Home AI block. Under the copy, a picker fills the height beside the card stage: it shows which
 * card is in front and jumps to any of them. The copy itself (children) stays server rendered.
 */
export default function AiColumns({ items, href, children }: { items: string[]; href: string; children: ReactNode }) {
  const [act, setAct] = useState(0);
  const go = useRef<(i: number) => void>(() => {});

  return (
    <>
      <div className="aic min-w-0 self-start lg:sticky lg:top-[max(7rem,calc((100svh-44rem)/2+2rem))]">
        {children}
        <div className="aic-picker mt-8 hidden max-w-lg border-t border-ink/10 pt-5 lg:block lg:[@media(max-height:599px)]:hidden">
          <p className="mb-3 font-mono text-[0.65rem] uppercase tracking-[0.28em] text-ink/45">Explore a capability</p>
          <ul className="grid grid-cols-3 gap-2">
            {items.map((it, i) => {
              // each entry wears its card's colour and icon
              const [from, to] = HUES[i % HUES.length];
              const on = i === act;
              return (
                <li key={it} className="min-w-0">
                  <button
                    type="button"
                    aria-pressed={on}
                    title={it}
                    onClick={() => go.current(i)}
                    style={on ? { background: `linear-gradient(135deg, ${from}, ${to})` } : undefined}
                    className={`group flex h-full w-full items-center gap-2 rounded-xl border p-1.5 text-left text-[0.78rem] font-semibold leading-tight ${
                      on ? "border-transparent text-white shadow-[0_12px_22px_-12px_rgba(10,36,23,0.6)]" : "border-[#14532d]/15 bg-white text-ink/75 shadow-[0_8px_18px_-14px_rgba(10,36,23,0.45)] transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#16a34a]/60 hover:text-ink"
                    }`}
                  >
                    <span
                      aria-hidden
                      className="aic-ico grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-transform duration-200 group-hover:scale-105"
                      style={on ? { background: "rgba(255,255,255,0.18)" } : { background: `${from}17`, color: from }}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-[1.15rem] w-[1.15rem]">
                        <path d={ART[it]?.icon} />
                      </svg>
                    </span>
                    <span className="min-w-0">{SHORT[it] ?? it}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="min-w-0">
        <AiExplorer items={items} href={href} onAct={setAct} goRef={go} />
      </div>
    </>
  );
}
