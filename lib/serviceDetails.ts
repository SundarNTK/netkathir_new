// Detail content for every service: one page per service at /services/<slug>.
// The first 19 entries come from the previous Netkathir site; Soil Analysis, Crop Analysis and the Digital Marketing services were written for this one.
// `name` is the exact label used in SERVICE_GROUPS (lib/data.ts), which is how a service is matched to its page.

export type ServiceDetail = {
  slug: string;
  name: string;
  title: string;
  summary: string;
  description: string;
  tags: string[];
  features: { title: string; description: string }[];
  whatIsIt: string;
  businessBenefits: string;
  useCases: { title: string; description: string }[];
  techStack: string[];
  industries: string[];
  faqs: { question: string; answer: string }[];
};

export const SERVICE_DETAILS: ServiceDetail[] = [
 {
  "slug": "ai-machine-learning-solutions",
  "name": "AI & Machine Learning Solutions",
  "title": "AI & Machine Learning Solutions",
  "summary": "Custom ML models trained on your business data, forecasting, classification, and recommendations, not generic off-the-shelf AI. See a demo.",
  "description": "We design and build machine learning systems shaped around your actual data and decisions, forecasting demand, detecting anomalies, scoring leads, or recommending next-best actions. Every model is trained, validated, and deployed against your real business context, not a generic template.",
  "tags": [
   "AI & ML"
  ],
  "features": [
   {
    "title": "Custom Model Development",
    "description": "Machine learning models built and trained on your own datasets for forecasting, classification, or recommendation use cases."
   },
   {
    "title": "Predictive Analytics",
    "description": "Turn historical data into forward-looking insight, demand forecasting, churn prediction, risk scoring, and more."
   },
   {
    "title": "Model Deployment & Monitoring",
    "description": "Production-grade deployment with ongoing monitoring so model accuracy is tracked and maintained over time."
   },
   {
    "title": "Data Pipeline Engineering",
    "description": "Clean, reliable pipelines that feed your models with the right data, on schedule, without manual intervention."
   }
  ],
  "whatIsIt": "AI & Machine Learning Solutions involve building custom predictive and analytical models trained directly on your own operational data. Rather than deploying generic pre-trained models, we design systems that learn the specific patterns, seasonality, and behavior unique to your business, for forecasting, classification, anomaly detection, or recommendation.",
  "businessBenefits": "Custom-trained models consistently outperform generic AI on business-specific tasks because they learn from your real data rather than broad internet-scale datasets. This means more accurate forecasts, fewer false positives in anomaly detection, and recommendations that actually reflect your customers' behavior, translating directly into reduced waste, better resource planning, and faster decision-making.",
  "useCases": [
   {
    "title": "Demand Forecasting",
    "description": "A retail or manufacturing business can predict inventory needs weeks in advance, reducing stockouts and overstock by training models on historical sales and seasonal patterns."
   },
   {
    "title": "Fraud & Anomaly Detection",
    "description": "Financial and e-commerce platforms can flag unusual transactions or account behavior in real time, using models trained on their own transaction history rather than generic rules."
   },
   {
    "title": "Customer Churn Prediction",
    "description": "Subscription businesses can identify at-risk customers before they cancel, allowing targeted retention offers based on real usage signals."
   }
  ],
  "techStack": [
   "Python",
   "TensorFlow",
   "PyTorch",
   "PostgreSQL",
   "AWS",
   "Docker",
   "MLflow"
  ],
  "industries": [
   "Retail",
   "Finance",
   "Manufacturing",
   "Healthcare",
   "Logistics",
   "E-commerce"
  ],
  "faqs": [
   {
    "question": "How much data do we need before a custom model becomes viable?",
    "answer": "It depends on the use case, but most forecasting and classification models produce useful results with 6-12 months of historical data. We assess your existing data during the initial engagement and recommend the right approach."
   },
   {
    "question": "Can you work with data that's spread across multiple systems?",
    "answer": "Yes. We build data pipelines that consolidate information from your ERP, CRM, and other systems into a clean dataset suitable for model training."
   },
   {
    "question": "How do you make sure the model stays accurate over time?",
    "answer": "We set up ongoing monitoring that tracks model performance against real outcomes, alerting your team and retraining the model when accuracy drifts."
   }
  ]
 },
 {
  "slug": "enterprise-ai-chatbots-virtual-assistants",
  "name": "Enterprise AI Chatbots & Virtual Assistants",
  "title": "Enterprise AI Chatbots & Virtual Assistants",
  "summary": "Conversational AI for support, sales, and internal queries around the clock. Integrates with your systems to take real action, not just answer questions.",
  "description": "We build enterprise-grade chatbots and virtual assistants that go beyond scripted flows, understanding context, handling multi-turn conversations, and integrating directly with your existing systems for real actions, not just answers.",
  "tags": [
   "AI & ML",
   "Chatbots"
  ],
  "features": [
   {
    "title": "Customer Support Automation",
    "description": "AI assistants that resolve common support queries instantly, escalating to your team only when truly needed."
   },
   {
    "title": "Sales & Lead Qualification Bots",
    "description": "Conversational agents that qualify leads, answer product questions, and hand off warm prospects to your sales team."
   },
   {
    "title": "Internal Knowledge Assistants",
    "description": "Virtual assistants that help your own staff find policies, procedures, and data without digging through documents."
   },
   {
    "title": "Multi-Channel Deployment",
    "description": "Deploy the same assistant across your website, WhatsApp, and internal tools with a consistent experience."
   }
  ],
  "whatIsIt": "Enterprise AI Chatbots and Virtual Assistants are conversational systems built to handle real business interactions, customer support, sales qualification, and internal employee queries, with the ability to take action inside your existing systems, not just generate text responses.",
  "businessBenefits": "A well-built enterprise chatbot reduces support ticket volume, shortens response times from hours to seconds, and frees your team to focus on complex cases that genuinely need a human. For sales, it means every lead gets an instant, consistent first response instead of waiting for the next available rep.",
  "useCases": [
   {
    "title": "24/7 Customer Support",
    "description": "An e-commerce or SaaS business can resolve common questions about orders, billing, or account issues instantly, any time of day, without adding headcount."
   },
   {
    "title": "Sales Lead Qualification",
    "description": "A B2B company can deploy a chatbot on its website to qualify inbound leads and book meetings automatically, ensuring no lead waits for a manual follow-up."
   },
   {
    "title": "Internal HR & IT Helpdesk",
    "description": "Organizations can give employees instant answers to policy, benefits, or IT questions through an internal assistant, reducing repetitive tickets to HR and IT teams."
   }
  ],
  "techStack": [
   "Anthropic Claude",
   "OpenAI API",
   "Node.js",
   "React",
   "WhatsApp Business API",
   "PostgreSQL"
  ],
  "industries": [
   "E-commerce",
   "Banking",
   "Healthcare",
   "Education",
   "Real Estate",
   "Technology"
  ],
  "faqs": [
   {
    "question": "Can the chatbot connect to our existing CRM or helpdesk?",
    "answer": "Yes. We integrate directly with tools like Salesforce, HubSpot, Zendesk, and custom internal systems so the assistant can look up and update real records, not just chat."
   },
   {
    "question": "What happens when the chatbot can't answer a question?",
    "answer": "It escalates to a human agent with the full conversation context, so your team doesn't have to ask the customer to repeat themselves."
   },
   {
    "question": "Can we deploy the same assistant on WhatsApp and our website?",
    "answer": "Yes. We build the assistant once and deploy it across multiple channels, website, WhatsApp, and internal tools, with a consistent experience."
   }
  ]
 },
 {
  "slug": "retrieval-augmented-generation-solutions",
  "name": "Retrieval-Augmented Generation (RAG) Solutions",
  "title": "Retrieval-Augmented Generation (RAG) Solutions",
  "summary": "AI that answers from your own documents: accurate, current, and grounded. Connects LLMs to your knowledge base, not generic training data. Talk to us.",
  "description": "We build RAG pipelines that connect large language models to your own knowledge base, documents, databases, and internal systems, so answers are grounded in your actual, current information rather than generic training data.",
  "tags": [
   "AI & ML",
   "RAG"
  ],
  "features": [
   {
    "title": "Knowledge Base Integration",
    "description": "Connect your documents, wikis, and databases so AI responses are grounded in your real, current information."
   },
   {
    "title": "Semantic Search Infrastructure",
    "description": "Vector search pipelines that retrieve the most relevant context before generating any response."
   },
   {
    "title": "Reduced Hallucination Design",
    "description": "Architecture patterns that keep answers grounded in retrieved facts instead of the model's own guesses."
   },
   {
    "title": "Continuous Knowledge Updates",
    "description": "Pipelines that keep your retrieval index fresh as documents and data change, without manual re-training."
   }
  ],
  "whatIsIt": "Retrieval-Augmented Generation (RAG) is an AI architecture that connects a large language model to your own documents and databases at query time, so every answer is grounded in your actual, current information instead of the model's general training data.",
  "businessBenefits": "RAG dramatically reduces the risk of AI 'hallucination', confidently wrong answers, because the system retrieves real facts before generating a response. This makes AI usable in situations where accuracy actually matters: legal, compliance, technical support, and internal knowledge management.",
  "useCases": [
   {
    "title": "Internal Knowledge Search",
    "description": "Employees can ask natural-language questions about internal policies, technical documentation, or past projects and get accurate answers pulled directly from company documents."
   },
   {
    "title": "Customer Support Grounded in Product Docs",
    "description": "Support teams can deploy an assistant that answers customer questions strictly from current product documentation, avoiding outdated or incorrect responses."
   },
   {
    "title": "Compliance & Legal Document Q&A",
    "description": "Legal and compliance teams can query large volumes of contracts or regulations and get answers with direct citations back to the source document."
   }
  ],
  "techStack": [
   "LangChain",
   "OpenAI API",
   "Vector databases",
   "Python",
   "PostgreSQL",
   "AWS"
  ],
  "industries": [
   "Legal",
   "Financial services",
   "Healthcare",
   "Technology",
   "Insurance",
   "Government"
  ],
  "faqs": [
   {
    "question": "How is RAG different from just fine-tuning a model?",
    "answer": "Fine-tuning bakes knowledge into the model itself, which becomes outdated as your data changes. RAG retrieves current information at the moment of the query, so updates to your documents are reflected immediately without retraining."
   },
   {
    "question": "What kind of documents can be connected?",
    "answer": "PDFs, Word documents, wikis, databases, and structured records, essentially any text-based knowledge source your organization already has."
   },
   {
    "question": "How do you prevent the AI from making up answers?",
    "answer": "The system is designed to answer only from retrieved content and to clearly indicate when no relevant information is found, rather than guessing."
   }
  ]
 },
 {
  "slug": "llm-integration-fine-tuning",
  "name": "LLM Integration & Fine-Tuning",
  "title": "LLM Integration & Fine-Tuning",
  "summary": "Integrate and fine-tune large language models to match your workflows, tone, and business rules, not one-size-fits-all responses. Talk to Netkathir today.",
  "description": "We integrate leading LLMs into your products and internal tools, and fine-tune them where needed so outputs match your domain, tone, and business rules, rather than relying on generic, one-size-fits-all responses.",
  "tags": [
   "AI & ML",
   "LLM"
  ],
  "features": [
   {
    "title": "LLM Provider Integration",
    "description": "Seamless integration with leading LLM providers, wired directly into your existing products and workflows."
   },
   {
    "title": "Domain-Specific Fine-Tuning",
    "description": "Fine-tune models on your own data so responses match your domain terminology, tone, and business rules."
   },
   {
    "title": "Prompt Engineering & Evaluation",
    "description": "Structured prompt design and testing to maximize output quality, consistency, and reliability."
   },
   {
    "title": "Cost & Performance Optimization",
    "description": "Model selection and caching strategies that balance response quality against latency and API cost."
   }
  ],
  "whatIsIt": "LLM Integration & Fine-Tuning is the process of connecting large language models into your products and internal tools, and adapting their outputs, through fine-tuning or structured prompting, to match your domain terminology, tone, and business rules.",
  "businessBenefits": "Generic LLM output often needs heavy editing before it fits a specific business context. Proper integration and fine-tuning close that gap, producing outputs your team can trust and ship directly, cutting review time and improving consistency across every AI-generated interaction.",
  "useCases": [
   {
    "title": "Domain-Specific Content Generation",
    "description": "A healthcare or legal business can generate first drafts of reports or summaries that already follow required terminology and formatting conventions."
   },
   {
    "title": "Custom Support Tone & Brand Voice",
    "description": "Customer-facing AI tools can be tuned to match a company's specific brand voice and escalation policies, rather than sounding generic."
   },
   {
    "title": "Structured Data Extraction",
    "description": "Businesses can use fine-tuned models to reliably extract structured fields from unstructured text like emails, contracts, or forms."
   }
  ],
  "techStack": [
   "OpenAI API",
   "Anthropic Claude",
   "Python",
   "LangChain",
   "AWS",
   "Docker"
  ],
  "industries": [
   "Legal",
   "Healthcare",
   "Financial services",
   "Media",
   "Technology",
   "E-commerce"
  ],
  "faqs": [
   {
    "question": "Do we always need to fine-tune a model, or is prompting enough?",
    "answer": "Many use cases are solved well with structured prompting and RAG alone, which is faster and cheaper. We recommend fine-tuning only when prompting can't reliably achieve the accuracy or consistency you need."
   },
   {
    "question": "Which LLM providers do you work with?",
    "answer": "We work with leading providers including OpenAI and Anthropic, and select the right model per use case based on accuracy, cost, and latency requirements."
   },
   {
    "question": "How do you manage ongoing API costs?",
    "answer": "We design prompt and caching strategies that minimize redundant API calls, and recommend the most cost-effective model for each specific task rather than defaulting to the most expensive option."
   }
  ]
 },
 {
  "slug": "ai-workflow-process-automation",
  "name": "AI Workflow & Process Automation",
  "title": "AI Workflow & Process Automation",
  "summary": "Automate multi-step processes with AI workflows. From document intake to approval, work moves forward without manual re-entry. Talk to Netkathir.",
  "description": "We design AI-powered automation that handles entire business processes end-to-end, not just single tasks, reading documents, making decisions, and triggering downstream actions across your existing systems.",
  "tags": [
   "AI & ML",
   "Automation"
  ],
  "features": [
   {
    "title": "End-to-End Process Automation",
    "description": "Automate multi-step workflows across departments, from document intake to final approval and record-keeping."
   },
   {
    "title": "Document Understanding & Extraction",
    "description": "AI that reads invoices, forms, and contracts, extracting structured data automatically into your systems."
   },
   {
    "title": "Rules-Based Decisioning",
    "description": "Combine AI judgment with your business rules for automated approvals, routing, and exception handling."
   },
   {
    "title": "System-to-System Orchestration",
    "description": "Automated handoffs between your existing tools so work moves forward without manual re-entry."
   }
  ],
  "whatIsIt": "AI Workflow & Process Automation combines AI decision-making with automation to handle entire multi-step business processes end-to-end, reading incoming documents, applying business rules, and triggering downstream actions, instead of automating just one isolated task.",
  "businessBenefits": "End-to-end automation removes the manual hand-off points where work typically stalls, waiting for someone to review a document, re-key data, or forward an email. That means faster turnaround times, fewer data-entry errors, and staff freed up for judgment-based work instead of repetitive processing.",
  "useCases": [
   {
    "title": "Invoice & Expense Processing",
    "description": "Finance teams can automatically extract data from incoming invoices, match them against purchase orders, and route them for approval without manual entry."
   },
   {
    "title": "Customer Onboarding Automation",
    "description": "Businesses can automate document collection, verification, and account setup for new customers, cutting onboarding time from days to minutes."
   },
   {
    "title": "Claims or Application Processing",
    "description": "Insurance or lending businesses can automate initial review and routing of applications, flagging only edge cases for human review."
   }
  ],
  "techStack": [
   "Python",
   "OpenAI API",
   "Node.js",
   "AWS",
   "REST APIs",
   "PostgreSQL"
  ],
  "industries": [
   "Finance",
   "Insurance",
   "Manufacturing",
   "Healthcare",
   "Logistics",
   "HR"
  ],
  "faqs": [
   {
    "question": "Does this replace our existing software, or work alongside it?",
    "answer": "It works alongside your existing systems, connecting to them via API to automate the handoffs between steps rather than replacing what already works."
   },
   {
    "question": "What happens with documents the AI can't confidently process?",
    "answer": "Low-confidence cases are automatically routed to a human reviewer instead of being processed incorrectly, so accuracy isn't sacrificed for automation."
   },
   {
    "question": "How long does it take to automate a process?",
    "answer": "Simple single-department workflows can be automated in a few weeks; complex, multi-system processes typically take longer and are rolled out in phases."
   }
  ]
 },
 {
  "slug": "intelligent-business-analytics-with-ai",
  "name": "Intelligent Business Analytics with AI",
  "title": "Intelligent Business Analytics with AI",
  "summary": "AI-powered dashboards and insights that go beyond static reporting. Surface trends, anomalies, and recommendations your team would otherwise miss.",
  "description": "We build analytics platforms that use AI to surface the insights that matter, trends, anomalies, and recommendations, instead of leaving your team to dig through static dashboards for answers.",
  "tags": [
   "AI & ML",
   "Analytics"
  ],
  "features": [
   {
    "title": "AI-Generated Insights",
    "description": "Automated detection of trends, outliers, and opportunities buried in your operational data."
   },
   {
    "title": "Natural Language Querying",
    "description": "Let your team ask business questions in plain language and get accurate, data-backed answers instantly."
   },
   {
    "title": "Real-Time Dashboards",
    "description": "Live, AI-enhanced dashboards that highlight what needs attention instead of just raw numbers."
   },
   {
    "title": "Automated Reporting",
    "description": "Scheduled, AI-summarized reports delivered to stakeholders without manual compilation."
   }
  ],
  "whatIsIt": "Intelligent Business Analytics with AI goes beyond static dashboards by using AI to actively surface the insights that matter, trends, outliers, and recommendations, and letting your team query data in plain language instead of building manual reports.",
  "businessBenefits": "Traditional dashboards require someone to know what question to ask. AI-powered analytics surfaces meaningful patterns proactively and lets non-technical staff get answers instantly through natural language, reducing the bottleneck on data teams and speeding up decision-making across the business.",
  "useCases": [
   {
    "title": "Sales Performance Insights",
    "description": "Sales leadership can ask plain-language questions about pipeline health and get instant, accurate answers instead of waiting for a report to be built."
   },
   {
    "title": "Operational Anomaly Detection",
    "description": "Operations teams can be automatically alerted when a metric, like production output or delivery times, deviates from normal patterns."
   },
   {
    "title": "Automated Executive Reporting",
    "description": "Leadership teams can receive AI-summarized weekly reports highlighting what changed and why, without manual compilation."
   }
  ],
  "techStack": [
   "Python",
   "Power BI",
   "PostgreSQL",
   "OpenAI API",
   "AWS",
   "Grafana"
  ],
  "industries": [
   "Retail",
   "Manufacturing",
   "Finance",
   "Healthcare",
   "Logistics",
   "Technology"
  ],
  "faqs": [
   {
    "question": "Can this connect to our existing BI tools?",
    "answer": "Yes, we can integrate with existing BI platforms like Power BI or build a standalone dashboard, depending on what your team already uses."
   },
   {
    "question": "How accurate is the natural language querying?",
    "answer": "We ground the system in your actual data schema and validate outputs during setup, so answers are checked against real data rather than guessed."
   },
   {
    "question": "Do we need a data team to maintain this?",
    "answer": "No. The system is designed so business users can query data directly; your existing IT or data team is only needed for initial setup and occasional maintenance."
   }
  ]
 },
 {
  "slug": "ai-agent-development",
  "name": "AI Agent Development",
  "title": "AI Agent Development",
  "summary": "Autonomous AI agents that plan, act, and complete multi-step tasks on their own. Equipped to call your tools and APIs within the guardrails you define.",
  "description": "We build agentic AI systems that go beyond single-response chatbots, agents capable of planning multi-step tasks, calling tools and APIs, and completing real work autonomously within the guardrails you define.",
  "tags": [
   "AI & ML",
   "Agentic AI"
  ],
  "features": [
   {
    "title": "Autonomous Task Execution",
    "description": "Agents that break down goals into steps and execute them across your tools without constant supervision."
   },
   {
    "title": "Tool & API Integration",
    "description": "Agents equipped to call your internal APIs and third-party services to complete real actions, not just generate text."
   },
   {
    "title": "Multi-Agent Orchestration",
    "description": "Coordinate multiple specialized agents working together on complex, multi-part business processes."
   },
   {
    "title": "Guardrails & Human Oversight",
    "description": "Configurable approval checkpoints and safety boundaries so autonomous agents operate within trusted limits."
   }
  ],
  "whatIsIt": "AI Agent Development builds autonomous systems capable of planning multi-step tasks, calling external tools and APIs, and completing real work with minimal supervision, going beyond a single-turn chatbot response to actually executing actions on your behalf.",
  "businessBenefits": "Agentic AI reduces the manual effort required to complete multi-step tasks that previously needed a human to coordinate, research, data gathering, cross-system updates, while configurable guardrails ensure the agent operates safely within limits you define, keeping humans in the loop where it matters.",
  "useCases": [
   {
    "title": "Automated Research & Reporting",
    "description": "An agent can gather information from multiple sources, synthesize findings, and produce a structured report, saving hours of manual research work."
   },
   {
    "title": "Multi-System Task Completion",
    "description": "An agent can be tasked with updating records across a CRM, sending follow-up communications, and logging results, coordinating actions across systems that don't otherwise talk to each other."
   },
   {
    "title": "Autonomous Customer Operations",
    "description": "Support or operations agents can independently resolve routine multi-step requests, like processing a refund or updating an account, within pre-approved limits."
   }
  ],
  "techStack": [
   "Anthropic Claude",
   "OpenAI API",
   "LangChain",
   "Python",
   "REST APIs",
   "AWS"
  ],
  "industries": [
   "Technology",
   "Finance",
   "E-commerce",
   "Professional services",
   "Logistics",
   "Healthcare"
  ],
  "faqs": [
   {
    "question": "How do you prevent an autonomous agent from making costly mistakes?",
    "answer": "We build configurable approval checkpoints so agents pause for human sign-off on high-stakes or irreversible actions, while low-risk steps proceed automatically."
   },
   {
    "question": "Can multiple agents work together on one process?",
    "answer": "Yes. We design multi-agent systems where specialized agents handle different parts of a complex process and coordinate with each other."
   },
   {
    "question": "What tools can an agent actually use?",
    "answer": "Agents can call any API you expose to them, internal systems, third-party services, databases, within the permissions you configure."
   }
  ]
 },
 {
  "slug": "saas-product-development",
  "name": "SaaS Product Development",
  "title": "SaaS Product Development",
  "summary": "Turn your software idea into a scalable, cloud-based SaaS product that delivers seamless user experiences and recurring business value.",
  "description": "We build secure, high-performance SaaS platforms designed to support business growth, simplify operations, and adapt to evolving customer needs.",
  "tags": [
   "SaaS"
  ],
  "features": [
   {
    "title": "Cloud-Native SaaS Applications",
    "description": "Develop scalable, secure, and high-performing SaaS platforms built using modern cloud-first architectures."
   },
   {
    "title": "Multi-Tenant Platform Architecture",
    "description": "Design applications that securely serve multiple customers from a single platform while ensuring complete tenant isolation."
   },
   {
    "title": "Subscription & User Management",
    "description": "Implement flexible subscription plans, secure authentication, user roles, billing, and license management capabilities."
   },
   {
    "title": "Continuous Enhancement & Support",
    "description": "Provide ongoing feature development, performance optimization, security updates, and long-term product maintenance."
   }
  ],
  "whatIsIt": "Software-as-a-Service (SaaS) Product Development is the process of designing, developing, and deploying cloud-hosted applications that users can access through a web browser or mobile device. Unlike traditional software, SaaS solutions are centrally managed, continuously updated, and offered through subscription-based or usage-based models.",
  "businessBenefits": "A well-designed SaaS platform reduces infrastructure overhead, enables faster product delivery, supports recurring revenue models, and allows businesses to scale efficiently without significant operational complexity.",
  "useCases": [
   {
    "title": "Customer Relationship Management (CRM)",
    "description": "A growing sales organization can use a SaaS CRM platform to centralize customer information, manage sales pipelines, automate follow-ups, and provide real-time reporting across distributed teams."
   },
   {
    "title": "Human Resource Management System (HRMS)",
    "description": "Organizations with multiple branches can adopt a cloud-based HR platform for employee onboarding, attendance tracking, payroll management, leave requests, and performance reviews through a single application."
   },
   {
    "title": "Learning Management System (LMS)",
    "description": "Educational institutions and corporate training providers can deliver online courses, assessments, certifications, and learner progress tracking through a scalable SaaS platform accessible from anywhere."
   }
  ],
  "techStack": [
   "React",
   "Node.js",
   "Flutter",
   "PostgreSQL",
   "Microsoft Azure",
   "AWS",
   "Docker",
   "REST APIs"
  ],
  "industries": [
   "Healthcare",
   "Finance",
   "Education",
   "Retail",
   "Manufacturing",
   "E-commerce",
   "Technology"
  ],
  "faqs": [
   {
    "question": "How long does it take to develop a SaaS product?",
    "answer": "Development timelines vary depending on project complexity and feature requirements. A Minimum Viable Product (MVP) can often be delivered within a few months, while enterprise-scale SaaS platforms typically require phased development."
   },
   {
    "question": "Can an existing desktop or on-premise application be converted into a SaaS platform?",
    "answer": "Yes. Legacy applications can be modernized into cloud-based SaaS solutions by redesigning the architecture, implementing multi-tenancy where needed, and migrating existing data securely."
   },
   {
    "question": "Can the SaaS application integrate with other business systems?",
    "answer": "Absolutely. SaaS platforms can integrate with ERP systems, CRM solutions, payment gateways, identity providers, communication platforms, analytics tools, and other third-party services through secure APIs."
   }
  ]
 },
 {
  "slug": "enterprise-application-development",
  "name": "Enterprise Application Development",
  "title": "Enterprise Application Development",
  "summary": "Large-scale internal applications built to fit how your organization runs, integrated with existing systems, not a rip-and-replace. Talk to Netkathir.",
  "description": "We build enterprise applications for complex internal operations, the systems your teams depend on daily, designed around your actual processes and integrated with the tools you already run, not a rip-and-replace approach.",
  "tags": [
   "Enterprise"
  ],
  "features": [
   {
    "title": "Custom Internal Systems",
    "description": "Applications purpose-built for your operational workflows instead of generic off-the-shelf software."
   },
   {
    "title": "Legacy System Integration",
    "description": "Connect new applications to your existing databases and systems without disrupting daily operations."
   },
   {
    "title": "Enterprise-Grade Security",
    "description": "Access controls, audit trails, and data protection built to meet enterprise compliance requirements."
   },
   {
    "title": "Scalable Multi-Department Rollout",
    "description": "Architecture designed to expand across departments and business units over time."
   }
  ],
  "whatIsIt": "Enterprise Application Development is the design and build of large-scale internal software that supports core business operations, the systems your teams depend on every day, built around your actual processes rather than forcing your organization into a generic template.",
  "businessBenefits": "Purpose-built enterprise applications eliminate the workarounds and manual processes that generic software forces on teams, improving daily efficiency, reducing errors from disconnected systems, and giving leadership accurate, real-time visibility into operations.",
  "useCases": [
   {
    "title": "Internal Operations Management",
    "description": "A manufacturing or logistics company can replace spreadsheet-based tracking with a purpose-built system for managing production, inventory, or fleet operations."
   },
   {
    "title": "Cross-Department Workflow Systems",
    "description": "Organizations with approval chains spanning multiple departments can get a single system that automates routing, notifications, and audit trails."
   },
   {
    "title": "Regulatory & Compliance Tracking",
    "description": "Businesses in regulated industries can build systems that enforce compliance requirements and maintain audit-ready records automatically."
   }
  ],
  "techStack": [
   "React",
   "ASP.NET Core",
   "Node.js",
   "SQL Server",
   "PostgreSQL",
   "Microsoft Azure"
  ],
  "industries": [
   "Manufacturing",
   "Healthcare",
   "Government",
   "Logistics",
   "Finance",
   "Education"
  ],
  "faqs": [
   {
    "question": "Can this integrate with our existing legacy systems?",
    "answer": "Yes. We design integration layers that connect new applications to existing databases and systems without requiring a disruptive full replacement."
   },
   {
    "question": "How do you handle security for internal enterprise systems?",
    "answer": "We build in role-based access controls, audit trails, and data protection measures aligned with your organization's compliance requirements from the start."
   },
   {
    "question": "Can the application scale as we add more departments?",
    "answer": "Yes, the architecture is designed to expand across departments and business units over time without requiring a rebuild."
   }
  ]
 },
 {
  "slug": "web-application-development",
  "name": "Web Application Development (React, Angular, .NET, Java)",
  "title": "Web Application Development",
  "summary": "Modern, scalable web platforms built using React, Angular, and .NET. Performance-focused and maintainable, from customer sites to internal admin tools.",
  "description": "We build production-grade web applications and platforms using modern frameworks like React, Angular, and .NET, designed to scale with your business, not just launch and stall. From customer-facing sites to internal admin tools, every build is performance-focused and maintainable.",
  "tags": [
   "Web",
   "Frontend"
  ],
  "features": [
   {
    "title": "Custom Web Applications",
    "description": "Purpose-built platforms tailored to your workflows, not generic templates stretched to fit."
   },
   {
    "title": "Responsive, Accessible Design",
    "description": "Interfaces that work cleanly across devices and meet accessibility standards from day one."
   },
   {
    "title": "Performance Optimization",
    "description": "Fast load times and smooth interactions, engineered from the architecture up rather than patched on later."
   },
   {
    "title": "Ongoing Maintenance & Support",
    "description": "Continued updates, monitoring, and support after launch so your platform stays secure and current."
   }
  ],
  "whatIsIt": "Web Application Development covers the design and build of production-grade web platforms, from customer-facing sites to internal admin tools, using modern frameworks like React, Angular, and .NET, engineered for performance and long-term maintainability rather than a one-off launch.",
  "businessBenefits": "A well-engineered web application loads fast, works reliably across devices, and can be extended over time without accumulating technical debt, directly improving user retention, conversion rates, and the cost of future development.",
  "useCases": [
   {
    "title": "Customer-Facing Web Platforms",
    "description": "Businesses can launch fast, responsive websites or portals that convert visitors into customers, built to handle real production traffic."
   },
   {
    "title": "Internal Admin & Operations Tools",
    "description": "Teams can get purpose-built internal dashboards and admin panels tailored to their exact workflows instead of adapting generic software."
   },
   {
    "title": "Customer Self-Service Portals",
    "description": "Companies can offer customers a self-service portal to manage accounts, orders, or support tickets, reducing inbound support load."
   }
  ],
  "techStack": [
   "React",
   "Angular",
   "ASP.NET Core",
   "Node.js",
   "PostgreSQL",
   "AWS"
  ],
  "industries": [
   "E-commerce",
   "Finance",
   "Healthcare",
   "Education",
   "Real Estate",
   "Technology"
  ],
  "faqs": [
   {
    "question": "Which framework do you recommend for our project?",
    "answer": "It depends on your team's existing stack, project complexity, and long-term maintenance plans. We assess this during initial discovery rather than defaulting to one framework."
   },
   {
    "question": "Do you handle ongoing maintenance after launch?",
    "answer": "Yes. We offer ongoing updates, monitoring, and support after launch to keep your platform secure and current."
   },
   {
    "question": "Can you rebuild an existing outdated website?",
    "answer": "Yes. We regularly modernize legacy web platforms, migrating them to current frameworks while preserving or improving existing functionality."
   }
  ]
 },
 {
  "slug": "mobile-app-development",
  "name": "Mobile App Development (Flutter)",
  "title": "Mobile App Development",
  "summary": "Cross-platform mobile apps using Flutter and backend integration. One codebase for iOS and Android, from MVP through app store deployment.",
  "description": "We build fast, reliable mobile apps for iOS and Android from a single Flutter codebase, fully connected to the backend systems and APIs your business already runs on. From MVP to full production release, we handle design, development, and app store deployment.",
  "tags": [
   "Mobile"
  ],
  "features": [
   {
    "title": "Cross-Platform Development",
    "description": "One Flutter codebase deployed to both iOS and Android, cutting development time and cost without compromising on native performance."
   },
   {
    "title": "Backend & API Integration",
    "description": "Seamless connections to your existing ERP, CRM, payment gateways, and third-party services."
   },
   {
    "title": "Offline-First Architecture",
    "description": "Apps that stay usable with poor or no connectivity, syncing data automatically once back online."
   },
   {
    "title": "App Store Deployment & Support",
    "description": "End-to-end handling of App Store and Play Store submissions, plus ongoing updates and maintenance after launch."
   }
  ],
  "whatIsIt": "Mobile App Development is the design and build of cross-platform mobile applications for iOS and Android from a single Flutter codebase, fully connected to your existing backend systems and APIs, taken from MVP through full app store deployment.",
  "businessBenefits": "A single cross-platform codebase cuts development time and cost roughly in half compared to building separate native apps, while offline-first architecture keeps the app usable even with poor connectivity, both of which translate directly into faster time-to-market and lower long-term maintenance cost.",
  "useCases": [
   {
    "title": "Customer Loyalty & Ordering Apps",
    "description": "Retail or food service businesses can launch a branded mobile app for ordering and loyalty programs, connected directly to their existing POS and inventory systems."
   },
   {
    "title": "Field Service & Technician Apps",
    "description": "Businesses with field teams can equip technicians with an offline-capable app for logging jobs, capturing signatures, and syncing data once back online."
   },
   {
    "title": "Consumer Marketplace Apps",
    "description": "Companies can launch a two-sided marketplace app connecting buyers and sellers, with real-time updates and payment integration."
   }
  ],
  "techStack": [
   "Flutter",
   "React Native",
   "Node.js",
   "Firebase",
   "REST APIs",
   "AWS"
  ],
  "industries": [
   "Retail",
   "Logistics",
   "Healthcare",
   "Hospitality",
   "Real Estate",
   "E-commerce"
  ],
  "faqs": [
   {
    "question": "Why Flutter instead of building separate native apps?",
    "answer": "Flutter lets us ship one codebase to both iOS and Android without compromising performance, cutting development time and cost while keeping the app feeling native on both platforms."
   },
   {
    "question": "Can the app work without an internet connection?",
    "answer": "Yes, we build offline-first architecture where needed, so the app stays usable with poor or no connectivity and syncs automatically once back online."
   },
   {
    "question": "Do you handle App Store and Play Store submission?",
    "answer": "Yes, we handle end-to-end submission to both stores, plus ongoing updates and maintenance after launch."
   }
  ]
 },
 {
  "slug": "erp-crm-development-integration",
  "name": "ERP & CRM Development / Integration",
  "title": "ERP & CRM Development & Integration",
  "summary": "Tailored ERP and CRM systems for finance, inventory, sales, and operations. One connected system shaped around your business, not a rigid template.",
  "description": "We build and integrate ERP and CRM systems shaped around how your business actually operates, covering finance, inventory, sales, and daily operations in one connected system, or integrated cleanly with the tools you already use.",
  "tags": [
   "ERP",
   "CRM"
  ],
  "features": [
   {
    "title": "Unified Business Operations",
    "description": "Bring finance, inventory, sales, and operations together in one system instead of juggling disconnected tools."
   },
   {
    "title": "Custom Workflow Automation",
    "description": "Approval chains, notifications, and reporting built around your actual internal processes."
   },
   {
    "title": "CRM & Sales Pipeline Integration",
    "description": "Connect customer and sales data directly into your ERP for a single, accurate operational view."
   },
   {
    "title": "Real-Time Reporting & Analytics",
    "description": "Live dashboards that give leadership accurate visibility into operations as they happen."
   }
  ],
  "whatIsIt": "ERP & CRM Development & Integration covers building or connecting the systems that manage your finance, inventory, sales, and customer data, either as one unified custom system, or integrated cleanly with the tools your teams already use, shaped around how your business actually operates.",
  "businessBenefits": "Bringing operational and customer data into one connected view eliminates the manual reconciliation and duplicate data entry that comes from disconnected tools, giving leadership accurate, real-time visibility and freeing staff from repetitive administrative work.",
  "useCases": [
   {
    "title": "Unified Operations for Multi-Branch Businesses",
    "description": "A business with multiple locations can manage finance, inventory, and sales from one connected system instead of separate spreadsheets per branch."
   },
   {
    "title": "Sales Pipeline & Customer Data Integration",
    "description": "Sales and operations teams can share a single accurate view of customer and order data instead of maintaining it separately in a CRM and ERP."
   },
   {
    "title": "Custom Approval Workflow Automation",
    "description": "Businesses with multi-level approval chains for purchases or expenses can automate routing, notifications, and record-keeping."
   }
  ],
  "techStack": [
   "ASP.NET Core",
   "React",
   "SQL Server",
   "PostgreSQL",
   "REST APIs",
   "Microsoft Azure"
  ],
  "industries": [
   "Manufacturing",
   "Retail",
   "Distribution",
   "Healthcare",
   "Finance",
   "Real Estate"
  ],
  "faqs": [
   {
    "question": "Should we build a custom ERP or integrate our existing tools?",
    "answer": "It depends on how well your current tools fit your workflows. We assess your existing systems and recommend whichever approach avoids unnecessary rebuilding while solving the actual disconnect."
   },
   {
    "question": "Can this connect to third-party accounting or payment tools?",
    "answer": "Yes, we build integrations to common accounting, payment, and logistics platforms as part of the system."
   },
   {
    "question": "How disruptive is the migration to a new system?",
    "answer": "We plan migrations in phases and carefully validate data accuracy throughout, minimizing disruption to daily operations."
   }
  ]
 },
 {
  "slug": "iot-solutions",
  "name": "IoT Solutions",
  "title": "IoT Solutions",
  "summary": "Connected device systems that turn real-world data into operational insight. Scales from a single facility to distributed device fleets.",
  "description": "We build IoT solutions that connect physical devices and sensors to your software systems, capturing real-world data and turning it into actionable insight and automation, from a single facility to distributed fleets.",
  "tags": [
   "IoT"
  ],
  "features": [
   {
    "title": "Device Connectivity & Data Ingestion",
    "description": "Reliable pipelines that bring sensor and device data into your systems in real time."
   },
   {
    "title": "Remote Monitoring & Control",
    "description": "Dashboards and controls to monitor and manage connected devices from anywhere."
   },
   {
    "title": "Predictive Maintenance",
    "description": "Use device data to anticipate failures before they happen, reducing downtime and repair costs."
   },
   {
    "title": "Scalable Device Fleet Management",
    "description": "Architecture that scales from a handful of devices to large distributed deployments."
   }
  ],
  "whatIsIt": "IoT Solutions connect physical devices and sensors to your software systems, capturing real-world data, equipment status, location, environmental conditions, and turning it into actionable insight, alerts, and automation across a single facility or a distributed fleet.",
  "businessBenefits": "Real-time visibility into physical assets enables predictive maintenance that catches failures before they cause downtime, reduces the cost of manual inspection, and gives operations teams data-driven control over equipment and facilities they previously had to manage reactively.",
  "useCases": [
   {
    "title": "Predictive Equipment Maintenance",
    "description": "Manufacturing facilities can monitor machine health in real time and schedule maintenance before a failure causes unplanned downtime."
   },
   {
    "title": "Fleet & Asset Tracking",
    "description": "Logistics businesses can track vehicle location, condition, and usage in real time across a distributed fleet."
   },
   {
    "title": "Environmental & Facility Monitoring",
    "description": "Businesses can monitor temperature, humidity, or occupancy across facilities and trigger automated alerts when conditions go out of range."
   }
  ],
  "techStack": [
   "Python",
   "AWS IoT",
   "MQTT",
   "PostgreSQL",
   "Grafana",
   "Node.js"
  ],
  "industries": [
   "Manufacturing",
   "Logistics",
   "Agriculture",
   "Real Estate",
   "Energy",
   "Healthcare"
  ],
  "faqs": [
   {
    "question": "What kind of hardware do we need?",
    "answer": "This depends on your use case, we work with a range of sensors and industrial IoT devices, and can advise on hardware selection as part of the initial assessment."
   },
   {
    "question": "Can this scale from a pilot to a full deployment?",
    "answer": "Yes, the architecture is designed to scale from a handful of devices in a pilot to large distributed deployments across multiple facilities."
   },
   {
    "question": "How is device data secured?",
    "answer": "We implement secure device authentication and encrypted data transmission as a standard part of every IoT deployment."
   }
  ]
 },
 {
  "slug": "cloud-solutions-migration",
  "name": "Cloud Solutions & Migration",
  "title": "Cloud Solutions & Migration",
  "summary": "Migrate and modernize your infrastructure on secure, scalable cloud platforms. Phased execution that minimizes downtime and risk along the way.",
  "description": "We plan and execute cloud migrations that minimize downtime and risk, moving your infrastructure and applications to secure, scalable cloud platforms, and re-architecting where it makes sense rather than a pure lift-and-shift.",
  "tags": [
   "Cloud"
  ],
  "features": [
   {
    "title": "Cloud Migration Strategy",
    "description": "Careful planning and phased execution that minimizes downtime and risk during migration."
   },
   {
    "title": "Infrastructure Modernization",
    "description": "Re-architect legacy infrastructure to take advantage of cloud-native scalability and cost efficiency."
   },
   {
    "title": "Multi-Cloud & Hybrid Setups",
    "description": "Architectures spanning multiple cloud providers or hybrid on-premise and cloud environments."
   },
   {
    "title": "Cost Optimization",
    "description": "Ongoing monitoring and right-sizing to keep cloud spend aligned with actual usage."
   }
  ],
  "whatIsIt": "Cloud Solutions & Migration involves planning and executing the move of your infrastructure and applications to secure, scalable cloud platforms, re-architecting where it creates real value rather than performing a pure lift-and-shift that just moves existing problems to the cloud.",
  "businessBenefits": "Cloud migration typically reduces infrastructure costs by aligning spend with actual usage, improves reliability through built-in redundancy, and gives your team the ability to scale resources up or down instantly instead of waiting on physical hardware procurement.",
  "useCases": [
   {
    "title": "Data Center to Cloud Migration",
    "description": "Businesses running on-premise servers can migrate to the cloud to reduce hardware costs and improve reliability, with a phased plan that minimizes downtime."
   },
   {
    "title": "Multi-Cloud & Hybrid Architecture",
    "description": "Organizations with regulatory or redundancy requirements can run workloads across multiple cloud providers or a hybrid on-premise/cloud setup."
   },
   {
    "title": "Cost Optimization for Existing Cloud Spend",
    "description": "Businesses already on the cloud but facing high bills can have their infrastructure right-sized and optimized to reduce unnecessary spend."
   }
  ],
  "techStack": [
   "AWS",
   "Microsoft Azure",
   "Google Cloud Platform",
   "Terraform",
   "Docker",
   "Kubernetes"
  ],
  "industries": [
   "Finance",
   "Healthcare",
   "Retail",
   "Technology",
   "Manufacturing",
   "Education"
  ],
  "faqs": [
   {
    "question": "Will migration cause downtime for our business?",
    "answer": "We plan phased migrations specifically to minimize downtime and risk, often executing cutover during low-traffic windows with rollback plans in place."
   },
   {
    "question": "Which cloud provider should we choose?",
    "answer": "This depends on your existing tools, compliance requirements, and cost structure. We assess your specific situation rather than defaulting to one provider."
   },
   {
    "question": "Can you help reduce our current cloud costs?",
    "answer": "Yes, ongoing cost optimization and right-sizing is part of our cloud engagement, even for infrastructure that's already migrated."
   }
  ]
 },
 {
  "slug": "devops-ci-cd",
  "name": "DevOps & CI/CD",
  "title": "DevOps & CI/CD",
  "summary": "Automated pipelines and infrastructure that ship code faster and safer. Removes manual bottlenecks from testing, deployment, and monitoring.",
  "description": "We set up DevOps practices and CI/CD pipelines that let your team ship code faster with fewer errors, automated testing, deployment, and infrastructure management that removes manual bottlenecks from your release process.",
  "tags": [
   "DevOps"
  ],
  "features": [
   {
    "title": "CI/CD Pipeline Setup",
    "description": "Automated build, test, and deployment pipelines that remove manual steps from every release."
   },
   {
    "title": "Infrastructure as Code",
    "description": "Version-controlled, repeatable infrastructure provisioning instead of manual server configuration."
   },
   {
    "title": "Monitoring & Alerting",
    "description": "Proactive monitoring and alerting so issues are caught before they impact users."
   },
   {
    "title": "Containerization & Orchestration",
    "description": "Docker and Kubernetes setups that make deployments consistent and scalable across environments."
   }
  ],
  "whatIsIt": "DevOps & CI/CD is the practice of automating your software build, test, and deployment pipeline, along with infrastructure management, so your team can ship code faster, with fewer manual errors, and with the confidence that every release has been consistently tested.",
  "businessBenefits": "Automated pipelines remove the manual bottlenecks that slow down releases and introduce human error, letting engineering teams ship more frequently and with more confidence, while proactive monitoring catches issues before they impact users.",
  "useCases": [
   {
    "title": "Automated Release Pipelines",
    "description": "Engineering teams can move from manual, error-prone deployments to automated pipelines that test and deploy code consistently on every release."
   },
   {
    "title": "Infrastructure as Code Adoption",
    "description": "Teams managing servers manually can move to version-controlled, repeatable infrastructure provisioning that eliminates configuration drift."
   },
   {
    "title": "Container-Based Deployment",
    "description": "Businesses running inconsistent environments can containerize applications with Docker and Kubernetes for consistent, scalable deployments."
   }
  ],
  "techStack": [
   "Docker",
   "Kubernetes",
   "GitHub Actions",
   "Azure DevOps",
   "Terraform",
   "Grafana"
  ],
  "industries": [
   "Technology",
   "Finance",
   "E-commerce",
   "Healthcare",
   "Media",
   "Education"
  ],
  "faqs": [
   {
    "question": "Do we need to change our current tech stack to adopt DevOps practices?",
    "answer": "No, we design CI/CD pipelines around your existing stack rather than requiring a rewrite. The goal is to automate what you already have."
   },
   {
    "question": "How long does it take to set up a CI/CD pipeline?",
    "answer": "Basic pipelines can be set up in a few weeks; more complex multi-environment setups with infrastructure as code take longer depending on your systems."
   },
   {
    "question": "Can you help us monitor production issues, not just deploy code?",
    "answer": "Yes, we set up monitoring and alerting as part of the DevOps engagement so issues are caught proactively, not just after deployment."
   }
  ]
 },
 {
  "slug": "it-consulting-digital-transformation",
  "name": "IT Consulting & Digital Transformation",
  "title": "IT Consulting & Digital Transformation",
  "summary": "Strategic guidance to modernize operations and technology across your business. A practical roadmap, not just a slide deck handed over and forgotten.",
  "description": "We work alongside your leadership team to identify where technology can remove friction, cut cost, and unlock growth, then help plan and execute the transformation, rather than handing over a slide deck and walking away.",
  "tags": [
   "Consulting"
  ],
  "features": [
   {
    "title": "Digital Maturity Assessment",
    "description": "A clear-eyed evaluation of where your current systems and processes stand today."
   },
   {
    "title": "Transformation Roadmapping",
    "description": "A phased, practical plan for modernizing operations without disrupting what already works."
   },
   {
    "title": "Change Management Support",
    "description": "Guidance for rolling out new systems and processes with minimal disruption to your teams."
   },
   {
    "title": "Ongoing Advisory",
    "description": "Continued strategic input as your transformation initiatives move from plan to execution."
   }
  ],
  "whatIsIt": "IT Consulting & Digital Transformation is a strategic engagement where we work directly with your leadership team to identify where technology is creating friction or cost, then build a practical, phased roadmap to modernize operations, with our team staying involved through execution, not just handing over a recommendation.",
  "businessBenefits": "A clear-eyed digital transformation roadmap prevents the common failure mode of technology initiatives, big investments that stall because there was no practical execution plan, ensuring that modernization efforts actually reduce cost and friction instead of just adding complexity.",
  "useCases": [
   {
    "title": "Digital Maturity Roadmapping",
    "description": "Leadership teams uncertain where to start with modernization can get a clear-eyed assessment and phased roadmap prioritized by business impact."
   },
   {
    "title": "Change Management for System Rollouts",
    "description": "Organizations rolling out new systems can get support managing the human side of change, training, communication, and adoption, not just the technical deployment."
   },
   {
    "title": "Ongoing Technology Advisory",
    "description": "Businesses without an internal CTO can get continued strategic technology input as their needs evolve, without hiring a full-time executive."
   }
  ],
  "techStack": [
   "Microsoft Azure",
   "AWS",
   "Power BI",
   "Microsoft 365",
   "REST APIs"
  ],
  "industries": [
   "Manufacturing",
   "Healthcare",
   "Retail",
   "Finance",
   "Government",
   "Education"
  ],
  "faqs": [
   {
    "question": "How is this different from hiring a management consultant?",
    "answer": "We combine strategic guidance with hands-on technical execution capability, so the roadmap we build is one our own team can help implement, not just a recommendation on paper."
   },
   {
    "question": "Do you work with our existing IT team, or replace them?",
    "answer": "We work alongside your existing team, providing strategic direction and additional execution capacity rather than replacing internal staff."
   },
   {
    "question": "How long does a typical engagement last?",
    "answer": "Initial assessment and roadmapping typically takes a few weeks; ongoing advisory engagements continue as long as you need strategic input."
   }
  ]
 },
 {
  "slug": "enterprise-architecture-consulting",
  "name": "Enterprise Architecture Consulting",
  "title": "Enterprise Architecture Consulting",
  "summary": "Architecture guidance that keeps complex systems coherent as you scale. Connects business goals to concrete technical decisions, not ad-hoc patchwork.",
  "description": "We help design and review enterprise architecture so your systems stay coherent, secure, and maintainable as complexity grows, connecting business goals to concrete technical decisions instead of ad-hoc patchwork.",
  "tags": [
   "Consulting",
   "Architecture"
  ],
  "features": [
   {
    "title": "Architecture Assessment & Review",
    "description": "Independent evaluation of your current architecture, identifying risks and improvement opportunities."
   },
   {
    "title": "System Design & Blueprinting",
    "description": "Clear architectural blueprints that align technical decisions with business objectives."
   },
   {
    "title": "Integration Strategy",
    "description": "Coherent plans for how new and existing systems connect, avoiding fragile point-to-point patchwork."
   },
   {
    "title": "Scalability & Resilience Planning",
    "description": "Architecture designed to handle growth and recover gracefully from failure."
   }
  ],
  "whatIsIt": "Enterprise Architecture Consulting is an assessment and design service that reviews how your systems, applications, and data connect, ensuring your technology architecture stays coherent, secure, and maintainable as complexity grows, replacing ad-hoc integrations with a deliberate architectural plan.",
  "businessBenefits": "Sound architecture prevents the accumulation of fragile, hard-to-maintain integrations that slow down every future project. A clear architectural blueprint reduces long-term technical debt and makes it faster and cheaper to add new capabilities down the line.",
  "useCases": [
   {
    "title": "Pre-Growth Architecture Review",
    "description": "A scaling business can get an independent review of its current architecture to identify risks before rapid growth exposes them."
   },
   {
    "title": "System Integration Planning",
    "description": "Organizations connecting multiple new and legacy systems can get a coherent integration strategy instead of fragile, ad-hoc point-to-point connections."
   },
   {
    "title": "Resilience & Disaster Recovery Planning",
    "description": "Businesses can have their architecture assessed and redesigned to handle failure gracefully, reducing the risk of extended outages."
   }
  ],
  "techStack": [
   "Microsoft Azure",
   "AWS",
   "REST APIs",
   "Kubernetes",
   "PostgreSQL"
  ],
  "industries": [
   "Finance",
   "Healthcare",
   "Technology",
   "Manufacturing",
   "Government",
   "Insurance"
  ],
  "faqs": [
   {
    "question": "Do you only review architecture, or also help implement changes?",
    "answer": "We do both, the assessment produces a concrete plan, and our team can help implement the recommended changes rather than just delivering a report."
   },
   {
    "question": "How long does an architecture assessment take?",
    "answer": "A typical assessment takes a few weeks depending on system complexity, and results in a prioritized set of findings and recommendations."
   },
   {
    "question": "Is this only useful for large enterprises?",
    "answer": "No, growing mid-size businesses often benefit most, since addressing architectural risk early is far cheaper than fixing it after systems are deeply entrenched."
   }
  ]
 },
 {
  "slug": "legacy-application-modernization",
  "name": "Legacy Application Modernization",
  "title": "Legacy Application Modernization",
  "summary": "Modernize aging systems without disrupting the business that depends on them. Phased migration that avoids risky big-bang rewrites.",
  "description": "We modernize legacy applications carefully, untangling old code, migrating to current platforms, and improving maintainability, all while keeping the business running on systems it depends on every day.",
  "tags": [
   "Consulting",
   "Modernization"
  ],
  "features": [
   {
    "title": "Legacy Code Assessment",
    "description": "A thorough audit of existing systems to identify risks, technical debt, and modernization priorities."
   },
   {
    "title": "Incremental Migration Planning",
    "description": "Phased modernization that avoids risky big-bang rewrites and keeps the business running throughout."
   },
   {
    "title": "Platform & Framework Upgrades",
    "description": "Move outdated systems onto current, supported platforms and frameworks."
   },
   {
    "title": "Data Migration & Integrity",
    "description": "Careful data migration that preserves accuracy and continuity through the transition."
   }
  ],
  "whatIsIt": "Legacy Application Modernization is the careful process of updating aging software, untangling outdated code, migrating to current platforms, and improving maintainability, while keeping the business running on systems it depends on every day, using phased migration instead of risky full rewrites.",
  "businessBenefits": "Modernized systems are cheaper to maintain, easier to secure, and able to integrate with current tools and talent, removing the growing risk of running critical operations on unsupported, hard-to-maintain legacy platforms.",
  "useCases": [
   {
    "title": "Outdated Platform Migration",
    "description": "Businesses running critical operations on unsupported or end-of-life platforms can migrate to current, supported technology without a disruptive full rewrite."
   },
   {
    "title": "Legacy Codebase Cleanup",
    "description": "Organizations struggling to find developers who can maintain old code can have it incrementally modernized into current, maintainable frameworks."
   },
   {
    "title": "Data Migration From Legacy Systems",
    "description": "Businesses can migrate historical data from legacy systems into modern platforms while preserving accuracy and continuity."
   }
  ],
  "techStack": [
   "ASP.NET Core",
   "React",
   "SQL Server",
   "PostgreSQL",
   "Microsoft Azure",
   "Docker"
  ],
  "industries": [
   "Government",
   "Finance",
   "Healthcare",
   "Manufacturing",
   "Insurance",
   "Education"
  ],
  "faqs": [
   {
    "question": "Do we need to stop using the old system during modernization?",
    "answer": "No, we use phased migration specifically to avoid this, the old system keeps running while we incrementally move functionality to the new platform."
   },
   {
    "question": "Is a full rewrite ever the right approach?",
    "answer": "Occasionally, but we default to incremental modernization since it carries far less risk than a big-bang rewrite, and only recommend a full rewrite when the existing code is genuinely unsalvageable."
   },
   {
    "question": "Can you preserve our historical data accurately?",
    "answer": "Yes, careful data migration and validation is a core part of every modernization project to ensure accuracy and continuity."
   }
  ]
 },
 {
  "slug": "technology-strategy-consulting",
  "name": "Technology Strategy Consulting",
  "title": "Technology Strategy Consulting",
  "summary": "Technology decisions aligned with where your business is actually headed. Clear-eyed build-vs-buy evaluation with real cost and risk visibility.",
  "description": "We help leadership teams make technology decisions that align with real business goals, evaluating platforms, vendors, and build-vs-buy tradeoffs with a clear view of cost, risk, and long-term fit.",
  "tags": [
   "Consulting",
   "Strategy"
  ],
  "features": [
   {
    "title": "Technology Roadmap Development",
    "description": "A prioritized, business-aligned plan for technology investment over the next 1-3 years."
   },
   {
    "title": "Build vs. Buy Evaluation",
    "description": "Clear-eyed analysis of when to build custom software versus adopt existing platforms."
   },
   {
    "title": "Vendor & Platform Selection",
    "description": "Independent evaluation of vendors and platforms against your actual requirements and budget."
   },
   {
    "title": "Risk & Cost Assessment",
    "description": "Honest assessment of technical risk and total cost of ownership before you commit."
   }
  ],
  "whatIsIt": "Technology Strategy Consulting helps leadership teams make major technology decisions, what to build, what to buy, which vendors to trust, grounded in a clear view of cost, risk, and long-term fit with where the business is actually headed, rather than following trends.",
  "businessBenefits": "A rigorous build-vs-buy and vendor evaluation process prevents costly technology investments that don't fit the business, saving significant money and time compared to committing to a platform or approach based on incomplete information.",
  "useCases": [
   {
    "title": "Build vs. Buy Decision Support",
    "description": "A business evaluating whether to build custom software or adopt an existing platform can get an honest, data-backed recommendation instead of vendor-driven advice."
   },
   {
    "title": "Vendor & Platform Selection",
    "description": "Organizations choosing between multiple software vendors can get an independent evaluation against their actual requirements and budget."
   },
   {
    "title": "Multi-Year Technology Roadmapping",
    "description": "Leadership teams can get a prioritized technology investment plan aligned with business goals for the next one to three years."
   }
  ],
  "techStack": [
   "Microsoft Azure",
   "AWS",
   "Power BI",
   "REST APIs"
  ],
  "industries": [
   "Finance",
   "Manufacturing",
   "Healthcare",
   "Retail",
   "Technology",
   "Education"
  ],
  "faqs": [
   {
    "question": "Are your recommendations influenced by vendor partnerships?",
    "answer": "No, our evaluations are based on your specific requirements, cost, and risk profile, not vendor relationships or commissions."
   },
   {
    "question": "How do you evaluate build vs. buy decisions?",
    "answer": "We weigh total cost of ownership, time to value, customization needs, and long-term maintenance burden for both paths before making a recommendation."
   },
   {
    "question": "Can you help us if we've already picked a vendor?",
    "answer": "Yes, we can validate an existing decision or help renegotiate terms if the evaluation reveals a better-fit alternative."
   }
  ]
 },
 {
  "slug": "soil-analysis",
  "name": "Soil Analysis",
  "title": "Soil Analysis",
  "summary": "Soil test readings turned into clear, field-level recommendations that farmers and agronomists can act on.",
  "description": "We build soil analysis tools that take lab results, field sensor readings and location data and turn them into plain-language guidance: what the soil needs, how much, and when. Recommendations are generated per field and per crop, so advice is specific instead of generic.",
  "tags": [
   "AI & ML",
   "Agriculture"
  ],
  "features": [
   {
    "title": "Soil Data Ingestion",
    "description": "Bring in lab reports, handheld and IoT sensor readings, and field boundaries into one clean, searchable record for every plot."
   },
   {
    "title": "Nutrient & pH Interpretation",
    "description": "Readings for nitrogen, phosphorus, potassium, pH, organic carbon and micronutrients are compared with crop-specific ranges and explained in simple terms."
   },
   {
    "title": "Field-Level Recommendations",
    "description": "Fertiliser and amendment guidance for each field and crop stage, with quantities and timing a farmer can follow directly."
   },
   {
    "title": "History & Trend Tracking",
    "description": "Season-over-season soil health, so improvement (or decline) is visible and advice improves as data builds up."
   }
  ],
  "whatIsIt": "Soil analysis measures what is actually in the soil: nutrients, acidity, organic matter and texture. On its own a lab report is a table of numbers. Our approach adds interpretation, comparing each reading with what the intended crop needs and producing a recommendation that a non-specialist can understand and apply.",
  "businessBenefits": "Targeted advice reduces over- and under-application of fertiliser, which lowers input cost and protects the soil over the long term. Farmers act on clear instructions instead of interpreting raw numbers, agronomists cover more fields in less time, and every field builds a record that makes next season's decisions better.",
  "useCases": [
   {
    "title": "Farm Advisory Platforms",
    "description": "An agri-services company gives each farmer a per-field soil report and fertiliser plan in their own language, generated from uploaded lab results."
   },
   {
    "title": "Cooperatives & Agri Retail",
    "description": "Input suppliers match product recommendations to measured soil needs, so customers buy what their fields actually require."
   },
   {
    "title": "Precision Agriculture Projects",
    "description": "Sensor readings from the field are combined with lab data to track soil moisture and nutrient levels across a growing season."
   }
  ],
  "techStack": [
   "Python",
   "Machine Learning",
   "IoT sensors",
   "PostgreSQL",
   "GIS / maps",
   "React",
   "Cloud (AWS)"
  ],
  "industries": [
   "Agriculture",
   "Agri-tech",
   "Agri input retail",
   "Plantations",
   "Research"
  ],
  "faqs": [
   {
    "question": "What data do we need to start?",
    "answer": "Soil test reports (or sensor readings) with the field location and intended crop are enough to begin. More history and more fields improve the quality of the guidance over time."
   },
   {
    "question": "Can recommendations be shown in local languages?",
    "answer": "Yes. Recommendations can be presented in the languages your farmers use, in simple wording rather than technical terms."
   },
   {
    "question": "Does this replace an agronomist?",
    "answer": "No. It does the routine interpretation quickly and consistently, so agronomists can spend their time on the cases that need expert judgement."
   }
  ]
 },
 {
  "slug": "crop-analysis",
  "name": "Crop Analysis",
  "title": "Crop Analysis",
  "summary": "Crop images and field data turned into health and yield insight, so problems are found early and decisions are based on evidence.",
  "description": "We build crop analysis solutions that read photos, drone or satellite imagery and field records to assess crop health, growth stage and likely yield. Early warnings for stress, disease and nutrient problems reach the right person while there is still time to act.",
  "tags": [
   "AI & ML",
   "Agriculture"
  ],
  "features": [
   {
    "title": "Image-Based Health Detection",
    "description": "Computer vision models review leaf, plant and canopy images to flag visible stress, pests and disease symptoms."
   },
   {
    "title": "Growth Stage Tracking",
    "description": "Each plot is followed through its growth stages, so activities such as irrigation and feeding are timed to the crop, not the calendar."
   },
   {
    "title": "Yield Estimation",
    "description": "Imagery, weather and field history are combined to estimate expected yield and show how it is trending during the season."
   },
   {
    "title": "Alerts & Field Reports",
    "description": "Clear alerts and shareable reports for farm managers, with the affected plot, the likely issue and the suggested next step."
   }
  ],
  "whatIsIt": "Crop analysis uses images and data to understand how a crop is performing. Instead of walking every row, teams get a consistent view of health and growth across all plots. Machine learning models are trained on labelled crop images, then checked against agronomist knowledge so results are useful in the field.",
  "businessBenefits": "Spotting stress or disease early means treating a small area instead of a whole field, which saves input cost and protects yield. Managers get one consistent picture across plots and seasons, and yield estimates support better planning for harvest, storage and sales.",
  "useCases": [
   {
    "title": "Disease & Pest Screening",
    "description": "Field staff photograph affected plants with a mobile app and get an instant likely diagnosis and suggested action, with escalation to an agronomist when unsure."
   },
   {
    "title": "Plantation Monitoring",
    "description": "Larger estates track canopy health and growth across blocks using periodic drone or satellite imagery, with a map view of problem areas."
   },
   {
    "title": "Yield Forecasting",
    "description": "Agri businesses and buyers estimate expected output by crop and region, to plan procurement, logistics and pricing."
   }
  ],
  "techStack": [
   "Python",
   "Computer Vision",
   "TensorFlow / PyTorch",
   "Mobile (Flutter)",
   "Drone & satellite imagery",
   "PostgreSQL",
   "Cloud (AWS)"
  ],
  "industries": [
   "Agriculture",
   "Agri-tech",
   "Plantations",
   "Food & Beverage supply chains",
   "Research"
  ],
  "faqs": [
   {
    "question": "What kind of images does it work with?",
    "answer": "Smartphone photos, drone imagery and satellite imagery can all be used. We agree the capture method with you based on the crop and the size of the area."
   },
   {
    "question": "How accurate are the results?",
    "answer": "Accuracy depends on the crop and the quality and amount of labelled training images. We validate against your agronomists' judgement before rollout and keep improving the model with real field data."
   },
   {
    "question": "Can it work in areas with weak connectivity?",
    "answer": "Yes. The mobile experience can capture images offline and sync when a connection is available."
   }
  ]
 },
 {
  "slug": "search-engine-optimization-seo",
  "name": "Search Engine Optimization (SEO)",
  "title": "Search Engine Optimization (SEO)",
  "summary": "Technical, on-page and content SEO that helps the right customers find your business on Google, and keeps working long after launch.",
  "description": "We improve how your website ranks and converts in organic search. That starts with a technical and content audit, then covers keyword and intent research, on-page optimisation, site speed and structure, and a content plan that earns relevant traffic month after month.",
  "tags": [
   "Digital Marketing",
   "SEO"
  ],
  "features": [
   {
    "title": "Technical SEO Audit",
    "description": "Crawlability, indexing, site speed, mobile experience, structured data and internal linking reviewed and fixed in priority order."
   },
   {
    "title": "Keyword & Intent Research",
    "description": "Search terms your customers really use, grouped by intent, so each page targets a clear need."
   },
   {
    "title": "On-Page & Content Optimisation",
    "description": "Titles, headings, copy, images and schema improved on existing pages, plus new pages for the gaps."
   },
   {
    "title": "Local & Authority Building",
    "description": "Google Business Profile, citations and quality, relevant links that strengthen trust in your brand."
   }
  ],
  "whatIsIt": "Search engine optimisation is the practice of making your website easier for search engines to understand and more useful to the people searching. Done well, it brings steady, high-intent visitors without paying for every click.",
  "businessBenefits": "Organic traffic compounds: the work you do this quarter keeps bringing enquiries next quarter. Visitors who find you by searching for what you offer are already interested, so SEO usually delivers a lower cost per lead than paid channels over time, and it improves the experience for every visitor.",
  "useCases": [
   {
    "title": "B2B Service Companies",
    "description": "Pages for each service and industry are structured to rank for the searches buyers make when comparing providers."
   },
   {
    "title": "E-commerce Stores",
    "description": "Category and product pages are optimised and the site is made fast and crawlable, so more shoppers find the catalogue."
   },
   {
    "title": "Local Businesses",
    "description": "Clinics, restaurants and shops improve their Google Business Profile and local pages to appear in nearby searches."
   }
  ],
  "techStack": [
   "Google Search Console",
   "Google Analytics 4",
   "Screaming Frog",
   "Lighthouse / PageSpeed",
   "Schema.org",
   "Next.js",
   "WordPress"
  ],
  "industries": [
   "B2B services",
   "E-commerce",
   "Healthcare",
   "Education",
   "Hospitality",
   "Local businesses"
  ],
  "faqs": [
   {
    "question": "How long before we see results?",
    "answer": "Technical fixes can show effects within weeks, while competitive keywords usually take three to six months of consistent work. We report progress monthly so you can see the trend."
   },
   {
    "question": "Do you guarantee a number one ranking?",
    "answer": "No honest agency can. We commit to a clear plan, transparent reporting and steady growth in qualified traffic and enquiries."
   },
   {
    "question": "Can you work with our existing website?",
    "answer": "Yes. We start by auditing the site you have and improve it in place, or advise on the right changes if a rebuild is the better option."
   }
  ]
 },
 {
  "slug": "social-media-marketing",
  "name": "Social Media Marketing",
  "title": "Social Media Marketing",
  "summary": "A consistent, on-brand presence on the platforms your customers use, with content, community and reporting handled end to end.",
  "description": "We plan and run social media for your brand: strategy, content calendars, design and video, posting, community replies and monthly reporting. Each platform gets content made for it, with a clear goal such as awareness, leads or loyalty.",
  "tags": [
   "Digital Marketing",
   "Social"
  ],
  "features": [
   {
    "title": "Strategy & Content Calendar",
    "description": "Audience, platforms, themes and a monthly calendar agreed up front so posting is planned, not last-minute."
   },
   {
    "title": "Creative & Video",
    "description": "Posts, carousels, short videos and stories designed in your brand style for each platform."
   },
   {
    "title": "Community Management",
    "description": "Comments and messages answered promptly and in your tone, with leads passed to your team."
   },
   {
    "title": "Reporting & Learning",
    "description": "Monthly reports on reach, engagement and enquiries, with what to do more of next month."
   }
  ],
  "whatIsIt": "Social media marketing builds visibility and trust by showing up regularly where your customers spend time. It combines useful content, a recognisable brand voice and real conversations with followers.",
  "businessBenefits": "A steady, professional presence keeps your brand in front of customers and gives prospects something to check before they contact you. Engaged followers become repeat customers and advocates, and the platforms provide direct feedback on what your audience cares about.",
  "useCases": [
   {
    "title": "Product Launches",
    "description": "A launch is supported by teasers, explainers and customer stories across platforms in the weeks around release."
   },
   {
    "title": "Brand Building for Services",
    "description": "Expertise is shown through tips, case highlights and team stories, building credibility with future clients."
   },
   {
    "title": "Recruitment & Employer Brand",
    "description": "Company culture content helps attract candidates and supports hiring campaigns."
   }
  ],
  "techStack": [
   "Meta Business Suite",
   "LinkedIn",
   "YouTube",
   "Instagram",
   "Canva / Figma",
   "Buffer / Hootsuite"
  ],
  "industries": [
   "Technology",
   "Retail",
   "Healthcare",
   "Education",
   "Hospitality",
   "Real estate"
  ],
  "faqs": [
   {
    "question": "Which platforms should we be on?",
    "answer": "It depends on where your customers are. B2B brands usually lead with LinkedIn and YouTube, consumer brands with Instagram and Facebook. We recommend a focused set rather than everything at once."
   },
   {
    "question": "Who approves the content?",
    "answer": "You do. We share the calendar and drafts in advance, and nothing is posted without your approval unless you ask us to."
   },
   {
    "question": "Do you handle paid social too?",
    "answer": "Yes. Paid campaigns are covered under Performance Marketing & Paid Ads and can run alongside your organic content."
   }
  ]
 },
 {
  "slug": "performance-marketing-paid-ads",
  "name": "Performance Marketing & Paid Ads",
  "title": "Performance Marketing & Paid Ads",
  "summary": "Paid campaigns on Google, Meta and LinkedIn that are built around measurable results: leads, sales and a cost per result you can track.",
  "description": "We plan, launch and optimise paid campaigns with a clear business target. Tracking is set up first, campaigns and creatives are tested against each other, and budget moves towards what works. You see every rupee spent and what it produced.",
  "tags": [
   "Digital Marketing",
   "Paid Ads"
  ],
  "features": [
   {
    "title": "Campaign Strategy & Setup",
    "description": "Goals, audiences, budgets and account structure planned for search, display, video and social."
   },
   {
    "title": "Conversion Tracking",
    "description": "Tags, events and CRM links so leads and sales are attributed to the campaign that produced them."
   },
   {
    "title": "Creative & Landing Pages",
    "description": "Ad copy, creatives and landing pages tested against each other to improve conversion."
   },
   {
    "title": "Weekly Optimisation & Reporting",
    "description": "Bids, keywords, audiences and budgets tuned weekly, with a clear report on spend and results."
   }
  ],
  "whatIsIt": "Performance marketing is paid advertising managed against measurable outcomes rather than impressions. Every campaign has a target, such as cost per lead or return on ad spend, and is adjusted continuously to reach it.",
  "businessBenefits": "Paid channels deliver results quickly and can be scaled up or down with your budget. Because outcomes are tracked, spend is directed to the audiences and messages that perform, and wasted budget is cut early.",
  "useCases": [
   {
    "title": "Lead Generation for B2B",
    "description": "Search and LinkedIn campaigns bring qualified enquiries for services and products, tracked through to your CRM."
   },
   {
    "title": "E-commerce Sales",
    "description": "Shopping and remarketing campaigns drive purchases, with budget guided by return on ad spend."
   },
   {
    "title": "App Installs & Launches",
    "description": "Campaigns drive installs or sign-ups for a new app or product, with creatives tested before budgets scale."
   }
  ],
  "techStack": [
   "Google Ads",
   "Meta Ads",
   "LinkedIn Ads",
   "Google Tag Manager",
   "Google Analytics 4",
   "Looker Studio"
  ],
  "industries": [
   "Technology",
   "E-commerce",
   "Education",
   "Healthcare",
   "Real estate",
   "Travel & hospitality"
  ],
  "faqs": [
   {
    "question": "What budget do we need to start?",
    "answer": "We recommend a test budget large enough to learn which audiences and messages work, then scale on results. We will suggest a figure after understanding your goals and market."
   },
   {
    "question": "Who owns the ad accounts?",
    "answer": "You do. Accounts are in your name and you keep full access to your data and history."
   },
   {
    "question": "How do we know it is working?",
    "answer": "You get a clear report each month (and a dashboard if you prefer) showing spend, leads or sales, and the cost of each."
   }
  ]
 },
 {
  "slug": "content-marketing-copywriting",
  "name": "Content Marketing & Copywriting",
  "title": "Content Marketing & Copywriting",
  "summary": "Clear, useful writing that explains what you do, builds trust and supports every other marketing channel.",
  "description": "We create the words your marketing runs on: website copy, blog articles, case studies, brochures, product descriptions and email content. Each piece is written for a specific reader and goal, in a voice that sounds like your brand.",
  "tags": [
   "Digital Marketing",
   "Content"
  ],
  "features": [
   {
    "title": "Content Strategy",
    "description": "Topics, formats and a publishing plan tied to what your customers ask and what you want them to do next."
   },
   {
    "title": "Website & Landing Page Copy",
    "description": "Clear, persuasive copy for pages that explain your offer and prompt action."
   },
   {
    "title": "Blogs, Articles & Case Studies",
    "description": "Well-researched pieces that show expertise and answer real questions, optimised for search."
   },
   {
    "title": "Brand Voice & Editing",
    "description": "A simple style guide and editing pass so all your content sounds consistent."
   }
  ],
  "whatIsIt": "Content marketing is publishing valuable material that attracts and informs your audience, while copywriting is the craft of writing text that prompts a specific action. Together they make your offer clear and your brand credible.",
  "businessBenefits": "Good content answers questions before the sales conversation starts, ranks in search for the topics you care about, and gives your sales team and social channels something worth sharing. It keeps working long after it is published.",
  "useCases": [
   {
    "title": "Thought Leadership Articles",
    "description": "Experts in your team are interviewed and their knowledge turned into articles that build authority."
   },
   {
    "title": "Case Studies",
    "description": "Completed projects are turned into clear stories with the problem, the solution and the result."
   },
   {
    "title": "Product & Service Pages",
    "description": "Complex offers are explained simply, in the words customers use."
   }
  ],
  "techStack": [
   "Google Docs",
   "Notion",
   "Grammarly",
   "SEO tools",
   "WordPress",
   "Headless CMS"
  ],
  "industries": [
   "Technology",
   "Professional services",
   "Healthcare",
   "Education",
   "Manufacturing",
   "Finance"
  ],
  "faqs": [
   {
    "question": "Do you write technical content?",
    "answer": "Yes. We work with your specialists to research and verify technical topics, then write them for the audience you want to reach."
   },
   {
    "question": "Can you write in languages other than English?",
    "answer": "We can arrange content in regional languages as well. Tell us the audience and we will confirm what we can support."
   },
   {
    "question": "How many revisions are included?",
    "answer": "Each piece includes review rounds agreed in advance, so the final version matches your expectations."
   }
  ]
 },
 {
  "slug": "email-whatsapp-marketing",
  "name": "Email & WhatsApp Marketing",
  "title": "Email & WhatsApp Marketing",
  "summary": "Direct messages to people who already know you: onboarding, offers, reminders and follow-ups that bring customers back.",
  "description": "We set up and run email and WhatsApp campaigns that reach customers where they respond. That covers list building, segmentation, templates, automated journeys and broadcasts, all with opt-in consent and clear reporting.",
  "tags": [
   "Digital Marketing",
   "Messaging"
  ],
  "features": [
   {
    "title": "List Building & Segmentation",
    "description": "Consent-based contact lists grouped by interest, behaviour and stage, so each message is relevant."
   },
   {
    "title": "Automated Journeys",
    "description": "Welcome series, abandoned-cart reminders, renewals and re-engagement flows that run on their own."
   },
   {
    "title": "WhatsApp Business Messaging",
    "description": "Approved templates, broadcasts and conversational flows through the WhatsApp Business Platform."
   },
   {
    "title": "Design, Testing & Reporting",
    "description": "Responsive templates, A/B tests on subject lines and offers, and reports on opens, clicks and conversions."
   }
  ],
  "whatIsIt": "Email and WhatsApp marketing are direct channels you own. Unlike social feeds, messages go straight to people who have chosen to hear from you, which makes them one of the most cost-effective ways to drive repeat business.",
  "businessBenefits": "Direct messaging keeps customers engaged between purchases, recovers lost sales, and gives you an audience that does not depend on a platform's algorithm. Automation means timely, personal messages without manual work.",
  "useCases": [
   {
    "title": "Customer Onboarding",
    "description": "New customers receive a short series of messages that helps them get started and see value quickly."
   },
   {
    "title": "Appointment & Renewal Reminders",
    "description": "Clinics, service centres and subscription businesses reduce no-shows and lapses with timely reminders."
   },
   {
    "title": "Promotions & Announcements",
    "description": "Offers and updates reach opted-in customers on email or WhatsApp, with results tracked by campaign."
   }
  ],
  "techStack": [
   "WhatsApp Business Platform",
   "Mailchimp",
   "Brevo",
   "SendGrid",
   "HubSpot",
   "Zoho Campaigns"
  ],
  "industries": [
   "E-commerce",
   "Healthcare",
   "Education",
   "Retail",
   "Automotive services",
   "Subscription businesses"
  ],
  "faqs": [
   {
    "question": "Is consent required?",
    "answer": "Yes. We only message people who have opted in, include clear unsubscribe options, and follow WhatsApp's and email providers' rules."
   },
   {
    "question": "Can messages be personalised?",
    "answer": "Yes. Names, products, dates and behaviour can be used to personalise messages automatically."
   },
   {
    "question": "Can it connect to our CRM or store?",
    "answer": "Yes. We integrate with common CRMs and commerce platforms so audiences and triggers stay up to date."
   }
  ]
 },
 {
  "slug": "analytics-conversion-optimization",
  "name": "Analytics & Conversion Optimization",
  "title": "Analytics & Conversion Optimization",
  "summary": "Clean measurement and steady testing, so you know what is working and turn more of your existing visitors into customers.",
  "description": "We set up reliable analytics, build dashboards you will actually use, and run a regular programme of improvements to your pages and journeys. Decisions about marketing and the website are made from evidence.",
  "tags": [
   "Digital Marketing",
   "Analytics"
  ],
  "features": [
   {
    "title": "Analytics Setup & Tracking Plan",
    "description": "GA4, tag management and event tracking planned around your goals, with a clean, documented setup."
   },
   {
    "title": "Dashboards & Reporting",
    "description": "Looker Studio or similar dashboards that bring traffic, leads and sales together in one view."
   },
   {
    "title": "Funnel & Behaviour Analysis",
    "description": "Where visitors drop off and why, using funnels, heatmaps and session recordings."
   },
   {
    "title": "A/B Testing & CRO",
    "description": "Structured tests on headlines, forms, layouts and offers, with results documented and rolled out."
   }
  ],
  "whatIsIt": "Analytics measures what visitors do on your site and where they come from. Conversion optimisation uses that evidence to improve pages and journeys so a larger share of visitors take the action you want.",
  "businessBenefits": "Improving conversion raises the return on every channel at once, because the same traffic produces more enquiries or sales. Reliable data also stops budget being spent on guesswork and shows which channels to grow.",
  "useCases": [
   {
    "title": "Lead Form Improvement",
    "description": "Form length, wording and placement are tested to increase completed enquiries."
   },
   {
    "title": "E-commerce Checkout",
    "description": "Drop-off points in the cart and checkout are found and fixed to recover lost sales."
   },
   {
    "title": "Marketing Attribution",
    "description": "Leads and revenue are tied back to campaigns, so budget moves towards what really performs."
   }
  ],
  "techStack": [
   "Google Analytics 4",
   "Google Tag Manager",
   "Looker Studio",
   "Microsoft Clarity",
   "Hotjar",
   "VWO"
  ],
  "industries": [
   "E-commerce",
   "B2B services",
   "SaaS",
   "Education",
   "Healthcare",
   "Travel & hospitality"
  ],
  "faqs": [
   {
    "question": "We already have analytics. Why do we need this?",
    "answer": "Many setups miss key events or double-count. We audit what you have, fix the gaps and make sure the numbers can be trusted before building on them."
   },
   {
    "question": "How much traffic is needed for testing?",
    "answer": "Enough visitors are needed for results to be reliable. If traffic is low, we focus on fixing clear issues and research-led changes first."
   },
   {
    "question": "Will we own the dashboards and data?",
    "answer": "Yes. Everything is set up in accounts you own, and we document it so your team can use it."
   }
  ]
 }
];

const BY_SLUG = new Map(SERVICE_DETAILS.map((s) => [s.slug, s]));

export const serviceBySlug = (slug: string) => BY_SLUG.get(slug);

export { servicePath } from "@/lib/serviceSlugs";
