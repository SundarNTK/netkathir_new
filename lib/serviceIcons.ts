/** One line icon (24x24 path, stroke) per service, matched on the service name so every row shows what it is about. */
const ICONS: [RegExp, string][] = [
  [/chatbot|virtual assistant/i, "M4 5h16v11H9l-5 4V5zM8 10h8M8 13h5"],
  [/retrieval|rag/i, "M4 5c0-1.1 3.6-2 8-2s8 .9 8 2-3.6 2-8 2-8-.9-8-2zm0 0v6c0 1.1 3.6 2 8 2m8-2V5M17 15l3 3m-5-1a3 3 0 1 0 0-.01"],
  [/llm|fine-tun/i, "M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4L12 3zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"],
  [/ai workflow|process automation/i, "M4 6h6v5H4zM14 13h6v5h-6zM10 8.5h4a2 2 0 0 1 2 2V13"],
  [/analytics with ai|intelligent business/i, "M4 20V10m6 10V4m6 16v-7M3 7l4-3 4 2 5-4"],
  [/agent/i, "M8 8h8a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3zM12 8V4M9.5 13h.01M14.5 13h.01"],
  [/machine learning|ai &/i, "M12 3a4 4 0 0 0-4 4 4 4 0 0 0-2 7 4 4 0 0 0 6 4V3zm0 0a4 4 0 0 1 4 4 4 4 0 0 1 2 7 4 4 0 0 1-6 4"],
  [/saas/i, "M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7zM12 12v4m-2-2h4"],
  [/enterprise application/i, "M4 21V5l8-2v18M12 9l8 2v10M8 9h.01M8 13h.01M8 17h.01"],
  [/web application/i, "M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01"],
  [/mobile/i, "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2"],
  [/erp|crm/i, "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"],
  [/iot/i, "M2 12h4l3-8 6 16 3-8h4"],
  [/cloud/i, "M7 18a5 5 0 0 1-.5-9.98A6.5 6.5 0 0 1 19 9.5a4.25 4.25 0 0 1-.25 8.5H7z"],
  [/devops|ci\/cd/i, "M17 8a5 5 0 1 0-9.9 1M7 16a5 5 0 1 0 9.9-1M7 4v5h5M17 20v-5h-5"],
  [/legacy|modern/i, "M4 12a8 8 0 0 1 14-5l2-2v6h-6l2.3-2.3A5.5 5.5 0 1 0 17.5 14"],
  [/architecture/i, "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5"],
  [/technology strategy|strategy/i, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5-2 5-5 2 2-5 5-2z"],
  [/consulting|transformation/i, "M4 18l6-6 4 4 6-8M14 8h6v6"],
  [/seo|search engine/i, "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5"],
  [/social/i, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"],
  [/performance|paid/i, "M3 11v3l12 5V6L3 11zM15 8a4 4 0 0 1 0 8M7 14v5"],
  [/content|copywriting/i, "M7 3h8l4 4v14H7zM14 3v5h5M10 13h6M10 17h6"],
  [/email|whatsapp/i, "M4 6h16v12H4zM4 7l8 6 8-6"],
  [/conversion|analytics/i, "M4 20V10m6 10V4m6 16v-7m4 7H2"],
];

export function serviceIconPath(name: string): string {
  return ICONS.find(([re]) => re.test(name))?.[1] ?? "M5 12h14m-6-6 6 6-6 6";
}
