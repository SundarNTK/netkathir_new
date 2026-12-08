"use client";

import { type ReactNode, useRef, useState } from "react";
import AiExplorer from "@/components/AiExplorer";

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
      <div className="min-w-0 self-start lg:sticky lg:top-[max(7rem,calc((100svh-44rem)/2+2rem))]">
        {children}
        <div className="mt-8 hidden max-w-lg border-t border-ink/10 pt-5 lg:block lg:[@media(max-height:660px)]:hidden">
          <p className="mb-3 font-mono text-[0.65rem] uppercase tracking-[0.28em] text-ink/45">Explore a capability</p>
          <ul className="grid grid-cols-3 gap-2">
            {items.map((it, i) => (
              <li key={it} className="min-w-0">
                <button
                  type="button"
                  aria-pressed={i === act}
                  title={it}
                  onClick={() => go.current(i)}
                  className={`flex h-full w-full items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[0.8rem] font-semibold leading-tight transition-colors duration-300 ${
                    i === act ? "border-[#15803d] bg-[#15803d] text-white" : "border-[#14532d]/10 bg-white text-ink/75 hover:border-[#16a34a]/50 hover:text-ink"
                  }`}
                >
                  <span className={`font-mono text-[0.62rem] ${i === act ? "text-white/70" : "text-[#16a34a]"}`}>0{i + 1}</span>
                  {SHORT[it] ?? it}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="min-w-0">
        <AiExplorer items={items} href={href} onAct={setAct} goRef={go} />
      </div>
    </>
  );
}
