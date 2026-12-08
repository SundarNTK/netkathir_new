/** Intrinsic size of each client logo, so the browser reserves its width before the file arrives (lazy loading without the band jumping). */
const SIZES: Record<string, [number, number]> = {
  "medconnect-ai.webp": [768, 251],
  "vigilnz.svg": [364, 336],
  "fit/heb.webp": [399, 216],
  "nurtem.webp": [325, 120],
  "appgm.webp": [215, 216],
  "fit/sri-siva-durga.webp": [480, 191],
  "golden-marine.webp": [276, 269],
  "fit/meena-fiberglas.webp": [480, 181],
  "fit/azibo.webp": [326, 216],
  "fit/shri-padhmam.webp": [221, 216],
  "fit/aafiya.webp": [225, 216],
  "fit/expressbazaar.webp": [480, 111],
  "fit/swiftgo.webp": [216, 216],
  "fit/marsden-eye-care.webp": [216, 216],
  "dressi.webp": [216, 216],
  "fit/hands-engineering.webp": [384, 216],
  "hh-services.webp": [1024, 427],
  "why-science.webp": [1024, 262],
  "auroville-learning.webp": [1500, 306],
  "bastion-data-solutions.webp": [265, 89],
  "aurodhan.webp": [292, 154],
  "everest-engineering.webp": [216, 216],
};

export function logoSize(src: string) {
  const [width, height] = SIZES[src.replace("/images/clients/trim/", "")] ?? [];
  return { width, height };
}
