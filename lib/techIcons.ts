import { siAngular, siDocker, siDotnet, siFlutter, siGooglecloud, siJenkins, siKubernetes, siLanggraph, siN8n, siOpenai, siPython, siReact } from "simple-icons";

/**
 * Icon for each technology / capability tag on the Services page.
 * Brand marks come from simple-icons (official paths + brand colours, filled, 24×24). Brands whose owners asked
 * simple-icons to drop their logo (AWS, Azure, Java/Oracle, OKD) — and non-brand tags — use a plain stroked glyph
 * tinted in a matching colour instead, so no withdrawn trademark is redrawn by hand.
 */
export type TechIcon = { path: string; color: string; stroke?: boolean };

const brand = (i: { path: string; hex: string }): TechIcon => ({ path: i.path, color: `#${i.hex}` });
const glyph = (path: string, color: string): TechIcon => ({ path, color, stroke: true });

const G = {
  cloud: "M7 18a5 5 0 0 1-.5-9.98A6.5 6.5 0 0 1 19 9.5a4.25 4.25 0 0 1-.25 8.5H7z",
  chip: "M8 8h8v8H8zM4 10h2m-2 4h2m12-4h2m-2 4h2M10 4v2m4-2v2m-4 12v2m4-2v2",
  cup: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9zm11 1h1.5a2.5 2.5 0 0 1 0 5H16M8 3c0 1.5 1 1.5 1 3m3-3c0 1.5 1 1.5 1 3",
  cluster: "M12 3l7 4v10l-7 4-7-4V7l7-4zm0 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  db: "M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zm0 0v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  sprout: "M12 21v-8m0 0c0-4 3-7 8-7 0 4-3 7-8 7zm0 0C12 9 9 6 4 6c0 4 3 7 8 7zM6 21h12",
  wheat: "M12 21V9m0 4c-2-1-3-3-3-5 2 1 3 3 3 5zm0 0c2-1 3-3 3-5-2 1-3 3-3 5zm0 4c-2-1-3-3-3-5 2 1 3 3 3 5zm0 0c2-1 3-3 3-5-2 1-3 3-3 5zm0-8c0-2 0-4 0-6",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14",
  layers: "M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5",
  modern: "M4 4v6h6M20 20v-6h-6M5.5 15A8 8 0 0 0 20 12M18.5 9A8 8 0 0 0 4 12",
};

export const TECH_ICONS: Record<string, TechIcon> = {
  OpenAI: brand(siOpenai),
  n8n: brand(siN8n),
  LangGraph: brand(siLanggraph),
  Python: brand(siPython),
  "Vector DB": glyph(G.db, "#7c3aed"),
  "Soil analysis": glyph(G.sprout, "#a16207"),
  "Crop analysis": glyph(G.wheat, "#65a30d"),
  ".NET": brand(siDotnet),
  Java: glyph(G.cup, "#e76f00"),
  React: { ...brand(siReact), color: "#149eca" }, // React's own cyan is unreadable on white chips; this is react.dev's darker cyan
  Angular: { ...brand(siAngular), color: "#dd0031" }, // Angular's classic red (the new mark is near-black)
  Flutter: brand(siFlutter),
  AWS: glyph(G.cloud, "#ff9900"),
  "AWS IoT": glyph(G.chip, "#ff9900"),
  Azure: glyph(G.cloud, "#0078d4"),
  GCP: brand(siGooglecloud),
  Kubernetes: brand(siKubernetes),
  OKD: glyph(G.cluster, "#db212e"),
  Docker: brand(siDocker),
  Jenkins: brand(siJenkins),
  Roadmaps: glyph(G.map, "#0e7490"),
  Architecture: glyph(G.layers, "#4f46e5"),
  Modernization: glyph(G.modern, "#16a34a"),
};
