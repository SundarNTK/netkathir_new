// Which page each service label from SERVICE_GROUPS (lib/data.ts) opens. Kept apart from the page content so client components can use it without loading all of it.
export const SERVICE_SLUGS: Record<string, string> = {
  "AI & Machine Learning Solutions": "ai-machine-learning-solutions",
  "Enterprise AI Chatbots & Virtual Assistants": "enterprise-ai-chatbots-virtual-assistants",
  "Retrieval-Augmented Generation (RAG) Solutions": "retrieval-augmented-generation-solutions",
  "LLM Integration & Fine-Tuning": "llm-integration-fine-tuning",
  "AI Workflow & Process Automation": "ai-workflow-process-automation",
  "Intelligent Business Analytics with AI": "intelligent-business-analytics-with-ai",
  "AI Agent Development": "ai-agent-development",
  "SaaS Product Development": "saas-product-development",
  "Enterprise Application Development": "enterprise-application-development",
  "Web Application Development (React, Angular, .NET, Java)": "web-application-development",
  "Mobile App Development (Flutter)": "mobile-app-development",
  "ERP & CRM Development / Integration": "erp-crm-development-integration",
  "IoT Solutions": "iot-solutions",
  "Cloud Solutions & Migration": "cloud-solutions-migration",
  "DevOps & CI/CD": "devops-ci-cd",
  "IT Consulting & Digital Transformation": "it-consulting-digital-transformation",
  "Enterprise Architecture Consulting": "enterprise-architecture-consulting",
  "Legacy Application Modernization": "legacy-application-modernization",
  "Technology Strategy Consulting": "technology-strategy-consulting",
  "Soil Analysis": "soil-analysis",
  "Crop Analysis": "crop-analysis",
  "Search Engine Optimization (SEO)": "search-engine-optimization-seo",
  "Social Media Marketing": "social-media-marketing",
  "Performance Marketing & Paid Ads": "performance-marketing-paid-ads",
  "Content Marketing & Copywriting": "content-marketing-copywriting",
  "Email & WhatsApp Marketing": "email-whatsapp-marketing",
  "Analytics & Conversion Optimization": "analytics-conversion-optimization",
};

/** The page for a service label, or "/services" when it has none. */
export const servicePath = (name: string) => (SERVICE_SLUGS[name] ? `/services/${SERVICE_SLUGS[name]}` : "/services");
