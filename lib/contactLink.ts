import { SERVICE_GROUPS } from "@/lib/data";

/** Every value the contact form's service list accepts, so a link never pre-selects a service that isn't there. */
const SERVICES = new Set([...SERVICE_GROUPS.flatMap((g) => g.items), "Other"]);

/** The service a "discuss this discipline" button should pre-select. */
export const AREA_SERVICE: Record<string, string> = {
  "AI & GenAI": "AI & Machine Learning Solutions",
  "Enterprise Software": "Enterprise Application Development",
  "Cloud & DevOps": "Cloud Solutions & Migration",
  "Digital Transformation": "IT Consulting & Digital Transformation",
};

/** Pick the service that matches what the visitor was reading or clicked. First matching rule wins. */
const TOPIC_RULES: [RegExp, string][] = [
  [/erp|crm/, "ERP & CRM Development / Integration"],
  [/chatbot|virtual assistant/, "Enterprise AI Chatbots & Virtual Assistants"],
  [/\brag\b|retrieval-augmented/, "Retrieval-Augmented Generation (RAG) Solutions"],
  [/fine-tun|\bllm\b|language model/, "LLM Integration & Fine-Tuning"],
  [/ai agent|langgraph/, "AI Agent Development"],
  [/soil/, "Soil Analysis"],
  [/crop|agricultur|farm/, "Crop Analysis"],
  [/analytics|business intelligence/, "Intelligent Business Analytics with AI"],
  [/automation|workflow|n8n/, "AI Workflow & Process Automation"],
  [/machine learning|genai|generative|\bai\b/, "AI & Machine Learning Solutions"],
  [/flutter|mobile app/, "Mobile App Development (Flutter)"],
  [/react|angular|\.net|\bjava\b|web app/, "Web Application Development (React, Angular, .NET, Java)"],
  [/\biot\b/, "IoT Solutions"],
  [/saas|garage bill|\bhrms\b/, "SaaS Product Development"],
  [/devops|ci\/cd/, "DevOps & CI/CD"],
  [/cloud|aws|azure/, "Cloud Solutions & Migration"],
  [/legacy|moderni[sz]/, "Legacy Application Modernization"],
  [/architecture/, "Enterprise Architecture Consulting"],
  [/strateg|consult|transformation/, "IT Consulting & Digital Transformation"],
  [/enterprise/, "Enterprise Application Development"],
];

export function serviceFromText(text: string): string {
  const t = text.toLowerCase();
  for (const [rule, service] of TOPIC_RULES) {
    if (rule.test(t) && SERVICES.has(service)) return service;
  }
  return "";
}

/** Contact page link that opens the form with the service and message already filled from what the visitor clicked. */
export function contactHref(opts?: { service?: string; message?: string }) {
  const q = new URLSearchParams();
  const service = (opts?.service && SERVICES.has(opts.service) ? opts.service : "") || serviceFromText(`${opts?.service ?? ""} ${opts?.message ?? ""}`);
  if (service) q.set("service", service);
  if (opts?.message) q.set("message", opts.message);
  const s = q.toString();
  return `/contact${s ? `?${s}` : ""}#contact-form`;
}
