import { TECH_ICONS } from "@/lib/techIcons";

/** Icon + pill for a technology or an industry on a service page. Brand marks come from the site's tech icon set;
    everything else gets a matching line glyph in a colour for its kind. Server component, no motion cost. */
type G = { d: string; c: string };

const TECH: [RegExp, G][] = [
  [/whatsapp|mail|sendgrid|brevo|campaign|chat/i, { d: "M4 6h16v12H4zM4 7l8 6 8-6", c: "#0d9488" }],
  [/analytics|looker|power bi|grafana|clarity|hotjar|vwo|tag manager|search console|lighthouse|pagespeed|screaming/i, { d: "M4 20V10m6 10V4m6 16v-7m4 7H2", c: "#d97706" }],
  [/ads|meta|linkedin|instagram|youtube|buffer|hootsuite|business suite/i, { d: "M3 11v3l12 5V6L3 11zM15 8a4 4 0 0 1 0 8M7 14v5", c: "#e11d48" }],
  [/seo|schema|cms|wordpress|docs|notion|grammarly|canva|figma|hubspot|microsoft 365/i, { d: "M7 3h8l4 4v14H7zM14 3v5h5M10 13h6M10 17h6", c: "#7c3aed" }],
  [/sql|postgres|database|vector|firebase/i, { d: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6", c: "#0284c7" }],
  [/aws|azure|cloud|terraform|kubernetes|docker|github|devops/i, { d: "M7 18a5 5 0 0 1-.5-9.98A6.5 6.5 0 0 1 19 9.5a4.25 4.25 0 0 1-.25 8.5H7z", c: "#4f46e5" }],
  [/learning|tensorflow|pytorch|langchain|openai|claude|mlflow|vision/i, { d: "M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z", c: "#16a34a" }],
  [/iot|mqtt|sensor|drone|satellite|gis|map/i, { d: "M2 12h4l3-8 6 16 3-8h4", c: "#0e7490" }],
  [/rest|api|node|next|react|angular|flutter|\.net|asp|mobile|headless/i, { d: "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16", c: "#0284c7" }],
];

const IND: [RegExp, G][] = [
  [/agri|plantation|farm|fertili|cooperative|seed/i, { d: "M12 21v-8m0 0c0-4 3-7 8-7 0 4-3 7-8 7zm0 0C12 9 9 6 4 6c0 4 3 7 8 7z", c: "#16a34a" }],
  [/health|hospital|pharma|clinic|life sciences/i, { d: "M3 12h4l2-5 4 10 2-5h6", c: "#e11d48" }],
  [/educ|edtech|universit|research|admission/i, { d: "M12 4 2 9l10 5 10-5-10-5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5", c: "#0284c7" }],
  [/retail|commerce|distribution|subscription|local|d2c|fmcg|consumer|marketplace|loyalty|wholesale|trading/i, { d: "M3 4h2l2 11h10l2-8H7M9 20h.01M16 20h.01", c: "#7c3aed" }],
  [/bank|financ|fintech|insurance|lending|accounting/i, { d: "M3 10l9-6 9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18", c: "#0d9488" }],
  [/manufactur|energy|utilit|automotive|food|beverage|factor|construction/i, { d: "M3 21V10l6 4V10l6 4V6h6v15H3z", c: "#d97706" }],
  [/logistic|travel|hospitality|delivery|supply|cold chain|field services/i, { d: "M2 16V7h11v9M13 10h4l4 4v2h-8M6 18.5h.01M17 18.5h.01", c: "#0e7490" }],
  [/real estate|buildings/i, { d: "M4 21V5l8-2v18M12 9l8 2v10M8 9h.01M8 13h.01M8 17h.01", c: "#b45309" }],
  [/saas|technolog|software|media|telecom|start-up|gaming|agencies|hr tech|it operations|streaming|platform|publishing/i, { d: "M3 5h18v11H3zM8 20h8M12 16v4", c: "#4f46e5" }],
  [/gov|legal|professional|b2b|hr|consult|shared services|public sector|enterprise|sales|customer|founder|private equity|services|scale-up|family/i, { d: "M3 8h18v12H3zM9 8V5h6v3M3 13h18", c: "#15803d" }],
];

export default function ServiceTag({ name, kind }: { name: string; kind: "tech" | "industry" }) {
  const brand = kind === "tech" ? TECH_ICONS[name] : undefined;
  const glyph = (kind === "tech" ? TECH : IND).find(([re]) => re.test(name))?.[1] ?? { d: "M3 8h18v12H3zM9 8V5h6v3", c: "#15803d" };
  const color = brand?.color ?? glyph.c;
  return (
    <span className="group/tag inline-flex items-center gap-2 rounded-full bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold text-[#0a2417] shadow-[0_8px_20px_-14px_rgba(10,36,23,0.6)] ring-1 ring-[#0a2417]/[0.07] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-14px_rgba(10,36,23,0.55)]">
      <span className="grid h-7 w-7 place-items-center rounded-full transition-transform duration-500 group-hover/tag:rotate-[-8deg] group-hover/tag:scale-110" style={{ background: `${color}18` }}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden {...(brand && !brand.stroke ? { fill: color } : { fill: "none", stroke: color, strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const })}>
          <path d={brand ? brand.path : glyph.d} />
        </svg>
      </span>
      {name}
    </span>
  );
}
