"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const NOTES: Record<string, string> = {
  "AI & Machine Learning Solutions": "Models trained on your own data for forecasting, classification and decisions.",
  "Enterprise AI Chatbots & Virtual Assistants": "Assistants that answer from your documents and hand over to a person when needed.",
  "Retrieval-Augmented Generation (RAG) Solutions": "Answers grounded in your knowledge base, with the sources to check them.",
  "LLM Integration & Fine-Tuning": "The right model wired into your product and tuned to your domain.",
  "AI Workflow & Process Automation": "Repetitive steps handed to agents and workflows, so people do the thinking.",
  "Intelligent Business Analytics with AI": "Dashboards that explain what changed, and why it matters.",
  "AI Agent Development": "Agents that plan, call your tools and finish multi-step work.",
  "Soil Analysis": "Soil readings turned into clear, field-level recommendations.",
  "Crop Analysis": "Crop images and data turned into health and yield insight.",
};

/**
 * The AI capability list as an explorer: a progress line runs down the side, and as you scroll the row at the middle of the screen
 * lights up and opens to say what it is (hovering or focusing any row does the same). Each row opens the AI part of Services.
 */
export default function AiExplorer({ items, href }: { items: string[]; href: string }) {
  const [act, setAct] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const pinned = useRef(false); // while the pointer is on a row, scrolling does not take over

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => {
        if (pinned.current) return;
        es.forEach((e) => {
          if (e.isIntersecting) setAct(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: "-46% 0px -46% 0px", threshold: 0 },
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, [items.length]);

  return (
    <div className="relative pl-7 md:pl-9" onMouseLeave={() => (pinned.current = false)}>
      {/* progress line */}
      <span aria-hidden className="absolute bottom-3 left-[7px] top-3 w-[2px] rounded bg-ink/10">
        <span className="absolute inset-x-0 top-0 block rounded bg-gradient-to-b from-[#22c55e] to-[#0e8f9c] transition-[height] duration-500 ease-out" style={{ height: `${((act + 1) / items.length) * 100}%` }} />
      </span>
      <ol className="space-y-1.5">
        {items.map((it, i) => {
          const on = act === i;
          const done = i < act;
          return (
            <li key={it} ref={(el) => { rows.current[i] = el; }} data-i={i} className="relative">
              {/* node on the line */}
              <span aria-hidden className={`absolute -left-[28px] top-[1.65rem] grid h-4 w-4 place-items-center rounded-full border-2 bg-white transition-all duration-500 md:-left-[36px] ${on ? "scale-125 border-[#16a34a]" : done ? "border-[#16a34a]/60" : "border-ink/20"}`}>
                <span className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${on || done ? "bg-[#16a34a]" : "bg-transparent"}`} />
              </span>
              <Link
                href={href}
                onMouseEnter={() => {
                  pinned.current = true;
                  setAct(i);
                }}
                onFocus={() => setAct(i)}
                className={`group relative block overflow-hidden rounded-2xl border px-5 py-4 transition-all duration-500 md:px-6 ${on ? "border-[#16a34a]/20 bg-white shadow-[0_26px_50px_-30px_rgba(20,83,45,0.55)]" : "border-transparent hover:bg-white/60"}`}
              >
                <span aria-hidden className={`absolute inset-y-0 left-0 w-[3px] origin-top bg-gradient-to-b from-[#22c55e] to-[#0e8f9c] transition-transform duration-500 ${on ? "scale-y-100" : "scale-y-0"}`} />
                <span className="flex items-center gap-4">
                  <span className={`font-mono text-xs transition-colors duration-500 ${on ? "text-[#16a34a]" : "text-ink/30"}`}>0{i + 1}</span>
                  <span className={`flex-1 font-display leading-tight transition-all duration-500 ${on ? "text-[clamp(1.4rem,2.4vw,2rem)] text-ink" : "text-[clamp(1.15rem,1.9vw,1.55rem)] text-ink/55"}`}>{it}</span>
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border text-sm transition-all duration-500 ${on ? "rotate-[-45deg] border-transparent bg-gradient-to-br from-[#16a34a] to-[#0e8f9c] text-white" : "border-ink/15 text-ink/40"}`}>→</span>
                </span>
                {/* the note opens under the active row */}
                <span className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <span className="overflow-hidden">
                    <span className="block max-w-xl pb-1 pl-8 pt-2 text-[0.95rem] leading-relaxed text-ink/65">{NOTES[it] ?? ""}</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
