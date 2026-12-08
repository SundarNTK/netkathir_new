// Direct answers for NT Nova's no-AI mode: works out WHAT is being asked about (a product, project, service, technology,
// country or company fact) and WHICH detail (price, time, link, platform, features, meaning), and replies with just that.
// Returns null when nothing specific is recognised, so the broader topic answers in lib/faq.ts take over.
// Input is the normalised question (see normalize() in lib/faq.ts: lower case, no punctuation, "how much" is "price").
// Only facts published on this site are stated.
import { areaSlug } from "@/lib/areaSlug";
import { CLIENTS, COUNTRIES, PRODUCTS, SITE } from "@/lib/data";

export type Direct = { reply: string; actions: { label: string; href: string }[]; topic: string };

const WHATSAPP = { label: "Chat on WhatsApp", href: SITE.whatsapp };
const ENQUIRY = { label: "Send an enquiry", href: "/contact" };
const PROJECTS = { label: "See projects", href: "/projects" };
const say = (topic: string, reply: string, ...actions: Direct["actions"]): Direct => ({ topic, reply, actions: actions.slice(0, 4) });
const and = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/* ------------------------------------------------------------------ what detail is wanted */

const ASK = {
  price: /\b(price|prices|pricing|cost|costs|charge|charges|fee|fees|rate|budget|free|paid|subscription|quote|quotation)\b/,
  time: /\b(timeline|duration|deadline|weeks|months|how many days|turnaround|delivery time|take to)\b/,
  link: /\b(link|download|url|play store|google play|playstore|install|official site|its website)\b/,
  platform: /\b(platform|platforms|android|ios|iphone|ipad|mobileapp|mobile|desktop|web version|available on)\b/,
  features: /\b(features?|functions?|functionality|modules?|what can|what does|what all)\b/,
  demo: /\b(demo|trial|try it|walkthrough)\b/,
  meaning: /^(what is|what are|what s|whats|explain|define|meaning of)\b|\bmeans?\b/,
  yesno: /^(do|does|can|could|is|are|has|have|will)\b/,
};

/* ------------------------------------------------------------------ products */

const PRODUCT_RE: Record<string, RegExp> = {
  GoByt: /\b(gobyt|go byt|gobyte)\b/,
  "Garage Bill": /\b(garage bill|garagebill|garage billing|garage software)\b/,
  HRMS: /\b(hrms|hr software|hr system|hr management)\b/,
  Coolie: /\bcoolie\b/,
};

const FILLER = new Set(
  "a an the and or of to in on for with about is are am be do does did can could would should will i you we us me my your our it its this that these there what which who how why when where any some please tell know want need like have has get give show more info information also too support supports include includes included feature features function app software product system option facility possible available use using work works".split(" ")
);
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|es|ed|s)$/, "") : w);
const content = (t: string) => t.split(" ").filter((w) => w.length > 2 && !FILLER.has(w)).map(stem);

function product(name: string, t: string): Direct | null {
  const p = PRODUCTS.find((x) => x.name === name);
  if (!p) return null;
  const about = { label: `About ${p.name}`, href: "/products" };
  const site = "site" in p && p.site ? p.site : "";
  const play = "play" in p && p.play ? p.play : "";
  const platforms = "meta" in p && p.meta ? p.meta[0] : "";
  const features: { title: string; text: string }[] = "features" in p && p.features ? p.features : [];
  const id = `product:${p.name}`;

  if (!p.live) return say(id, `${p.name} is coming soon. Details aren't published yet; our team can tell you when it's ready.`, ENQUIRY, about);
  if (ASK.price.test(t))
    return say(id, `There's no published price for ${p.name}. Tell us how you plan to use it and the team will share the cost.`, { label: "Ask for pricing", href: "/contact" }, WHATSAPP);
  if (ASK.demo.test(t)) return say(id, `Yes, you can ask for a demo of ${p.name}. Send an enquiry or message us on WhatsApp and the team will set it up.`, { label: "Request a demo", href: "/contact" }, WHATSAPP);
  if (ASK.link.test(t)) {
    if (site || play) return say(id, [`Here you go:`, site && `Website: ${site}`, play && `Google Play: ${play}`].filter(Boolean).join("\n"), ...(play ? [{ label: "Google Play", href: play }] : []), ...(site ? [{ label: `Visit ${p.name}`, href: site }] : []));
    return say(id, `There's no public download link for ${p.name}. The team can set you up or show you a demo.`, { label: "Request a demo", href: "/contact" }, WHATSAPP);
  }
  if (/\b(ios|iphone|ipad)\b/.test(t)) return say(id, `${p.name} is listed for ${platforms}. An iOS version isn't listed, so please check with the team.`, about, ENQUIRY);
  if (ASK.platform.test(t) && platforms) return say(id, `${p.name} is available on ${platforms}.`, about, ...(play ? [{ label: "Google Play", href: play }] : []));

  // a particular feature: "does HRMS have payroll?"
  const named = new Set(content(p.name.toLowerCase()));
  const words = content(t).filter((w) => !named.has(w) && !["gobyt", "garage", "bill", "hrm", "hrms"].includes(w));
  const scored = features
    .map((f) => {
      const title = content(f.title.toLowerCase().replace(/[^a-z0-9 ]/g, " "));
      const text = content(f.text.toLowerCase().replace(/[^a-z0-9 ]/g, " "));
      return { f, s: words.reduce((n, w) => n + (title.includes(w) ? 3 : text.includes(w) ? 1 : 0), 0) };
    })
    .sort((a, b) => b.s - a.s);
  if (words.length && scored[0]?.s) return say(id, `Yes. ${p.name} covers this under "${scored[0].f.title}": ${scored[0].f.text}`, about, { label: "Request a demo", href: "/contact" });
  if (ASK.features.test(t) && features.length) return say(id, `${p.name} includes:\n${features.map((f) => `- ${f.title}`).join("\n")}\n\nAsk me about any one of these.`, about, { label: "Request a demo", href: "/contact" });
  if (words.length && ASK.yesno.test(t) && features.length)
    return say(id, `I don't see that in the published features of ${p.name}. The team can confirm whether it's possible.`, WHATSAPP, ENQUIRY, about);

  return say(id, `${p.name}: ${p.text}${platforms ? `\nAvailable on ${platforms}.` : ""}`, about, ...(site ? [{ label: `Visit ${p.name}`, href: site }] : [{ label: "Request a demo", href: "/contact" }]));
}

/* ------------------------------------------------------------------ client projects */

const CLIENT_RE: [string, RegExp][] = [
  ["WhyScience", /\b(why ?science)\b/],
  ["Nurtem", /\bnurtem\b/],
  ["Vigilnz", /\bvigil[nz]+\b/],
  ["Bastion Data Solutions", /\bbastion\b/],
  ["MedConnect AI", /\bmed ?connect\b/],
  ["Aafiya PDOMS", /\b(aafiya|pdoms)\b/],
  ["HEB", /\b(heb|hindu endowments)\b/],
  ["APPGM", /\bappgm\b/],
  ["Sri Siva Durga Temple", /\b(siva durga|sivadurga)\b/],
  ["Golden Marine Harvest", /\bgolden marine\b/],
  ["Meena Fiberglas Industries", /\bmeena\b/],
  ["Azibo", /\bazibo\b/],
  ["Shri Padhmam Industries", /\b(padhmam|padmam)\b/],
  ["ExpressBazaar", /\bexpress ?bazaar\b/],
  ["SwiftGoo", /\bswift ?goo?\b/],
  ["Marsden Eye Care", /\bmarsden\b/],
  ["Dressi", /\bdressi\b/],
  ["Hands Engineering", /\bhands engineering\b/],
  ["HH Services", /\bhh services\b/],
  ["Auroville Learning", /\bauroville learning\b/],
  ["Aurodhan", /\baurodhan\b/],
  ["Everest Engineering Group", /\beverest\b/],
];

function client(name: string, t: string): Direct | null {
  const c = CLIENTS.find((x) => x.name === name);
  if (!c) return null;
  const extra = name === "HEB" && /\b(booking|concurrent|load|firewalking|door|iot)\b/.test(t) ? "\nIts firewalking booking system handled 1,000+ concurrent bookings, and HEB door access runs on AWS IoT." : "";
  return say(`client:${name}`, `${c.name} (${c.sector})${c.status ? `, ${c.status.toLowerCase()}` : ""}: ${c.note ?? "one of our listed projects."}${extra}`, PROJECTS, ENQUIRY);
}

const SECTORS: [string, RegExp, RegExp][] = [
  ["healthcare", /\b(health|healthcare|hospital|clinic|medical|doctor|patient)\b/, /health|hospital|clinic|patient/i],
  ["education", /\b(education|school|college|learning|elearning|student|coaching)\b/, /education|learning/i],
  ["temple", /\b(temple|pooja|religious)\b/, /temple/i],
  ["ERP", /\b(erp|manufacturing|factory|inventory|textile|apparel)\b/, /\berp\b/i],
  ["eCommerce and delivery", /\b(ecommerce|online store|marketplace|shop|delivery|logistics)\b/, /ecommerce|marketplace|delivery/i],
  ["HR and payroll", /\b(payroll|hr)\b/, /payroll|hrms/i],
  ["cybersecurity", /\b(cyber ?security|security)\b/, /cybersecurity/i],
  ["AI", /\bai\b/, /\bAI\b/],
  ["website", /\b(website|wordpress|corporate site)\b/, /website|wordpress/i],
];
const PAST_WORK = /\b(projects?|clients?|built|done|delivered|worked|experience|portfolio|case stud|examples?|samples?|references?)\b/;
const BUILD = /\b(build|develop|make|create|need|want)\b/;

function sector(t: string, mode: "past" | "build"): Direct | null {
  if (mode === "past" ? !PAST_WORK.test(t) : !BUILD.test(t)) return null;
  const hit = SECTORS.find(([, q]) => q.test(t));
  if (!hit) return null;
  const found = CLIENTS.filter((c) => hit[2].test(`${c.sector} ${c.note ?? ""}`)).slice(0, 4);
  if (!found.length) return null;
  const lead = mode === "past" ? `Yes, we have ${hit[0]} work:` : `Yes, we can build that. Closest ${hit[0]} work we've delivered:`;
  return say("sector", `${lead}\n${found.map((c) => `- ${c.name}: ${c.note ?? c.sector}`).join("\n")}`, PROJECTS, ENQUIRY);
}

/* ------------------------------------------------------------------ services */

type Service = { re: RegExp; label: string; group: string; about: string; meaning?: string };
const AI = "AI & GenAI";
const SW = "Enterprise Software";
const CLOUD = "Cloud & DevOps";
const DT = "Digital Transformation";
const DM = "Digital Marketing";
const SERVICES: Service[] = [
  { re: /\b(chatbots?|chat bots?|virtual assistants?)\b/, label: "AI chatbots and virtual assistants", group: AI, about: "They answer from your documents and hand over to a person when needed.", meaning: "A chatbot is software that answers people's questions in a chat window." },
  { re: /\b(rag|retrieval augmented)\b/, label: "RAG solutions", group: AI, about: "Answers come from your own knowledge base, with sources you can check.", meaning: "RAG (Retrieval-Augmented Generation) means the AI first looks up your documents, then writes its answer from what it found." },
  { re: /\b(llms?|fine ?tun\w*|gpt|large language)\b/, label: "LLM integration and fine-tuning", group: AI, about: "We wire the right model into your product and tune it to your domain.", meaning: "An LLM (large language model) is the AI that understands and writes text. Fine-tuning trains it further on your own examples." },
  { re: /\b(ai agents?|agentic|agents? development)\b/, label: "AI agent development", group: AI, about: "Agents plan, call your tools and finish multi-step work.", meaning: "An AI agent is an AI that can plan steps and use tools to finish a task, not only answer." },
  { re: /\b(workflow automation|process automation|automat\w+|n8n|langgraph)\b/, label: "AI workflow and process automation", group: AI, about: "Repetitive steps go to agents and workflows, so your people do the thinking." },
  { re: /\b(business analytics|ai analytics|dashboards?|predictive|forecast\w*)\b/, label: "business analytics with AI", group: AI, about: "Dashboards that explain what changed and why it matters." },
  { re: /\bml\b/, label: "AI and machine learning solutions", group: AI, about: "Models trained on your own data for forecasting, classification and decisions.", meaning: "Machine learning is software that learns patterns from data to predict or classify." },
  { re: /\bsoil\b/, label: "soil analysis", group: AI, about: "Soil readings are turned into clear, field-level recommendations." },
  { re: /\b(crops?|agricultur\w*|farm\w*)\b/, label: "crop analysis", group: AI, about: "Crop images and data are turned into health and yield insight." },
  { re: /\b(mobileapp|android app|ios app|flutter app|mobile development)\b/, label: "mobile app development", group: SW, about: "We build mobile apps with Flutter." },
  { re: /\b(website|web ?apps?|web application|web development|web portal)\b/, label: "web application development", group: SW, about: "We build with React, Angular, .NET and Java." },
  { re: /\bsaas\b/, label: "SaaS product development", group: SW, about: "We build the product from idea to a running service.", meaning: "SaaS is software people use online by subscription, with nothing to install." },
  { re: /\berp\b/, label: "ERP development and integration", group: SW, about: "Recent ERP work includes Meena Fiberglas and Azibo.", meaning: "ERP is one system that runs a business: purchasing, stock, production, sales and accounts." },
  { re: /\bcrm\b/, label: "CRM development and integration", group: SW, about: "We build a CRM or connect the one you already use.", meaning: "A CRM keeps your customers, enquiries and follow-ups in one place." },
  { re: /\b(iot|internet of things|door access)\b/, label: "IoT solutions", group: SW, about: "IoT is configured in our HRMS, and HEB door access runs on AWS IoT.", meaning: "IoT means physical devices, such as door locks or sensors, connected to software." },
  { re: /\b(cloud migration|cloud solutions?|cloud services?|cloud|migrat\w+)\b/, label: "cloud solutions and migration", group: CLOUD, about: "We work with AWS, Azure and GCP, including moving existing systems across." },
  { re: /\b(devops|cicd|pipelines?)\b/, label: "DevOps and CI/CD", group: CLOUD, about: "We set up pipelines so releases are quick and repeatable.", meaning: "CI/CD means code is tested and released automatically each time it changes." },
  { re: /\b(legacy|moderni[sz]\w*|old (system|software|application))\b/, label: "legacy application modernization", group: DT, about: "We move older systems to a current, maintainable design." },
  { re: /\b(it consulting|consulting|consultancy|enterprise architecture|technology strategy|digital transformation)\b/, label: "IT consulting and digital transformation", group: DT, about: "This covers enterprise architecture and technology strategy." },
  { re: /\b(seo|search engine)\b/, label: "Search Engine Optimization (SEO)", group: DM, about: "It helps the right customers find your site in search.", meaning: "SEO is improving a website so it appears higher in search results." },
  { re: /\bsocial media\b/, label: "social media marketing", group: DM, about: "Campaigns that bring the right customers to you." },
  { re: /\b(paid ads|google ads|meta ads|ppc|performance marketing|advertis\w+)\b/, label: "performance marketing and paid ads", group: DM, about: "Paid campaigns aimed at the right customers." },
  { re: /\b(content marketing|copywriting)\b/, label: "content marketing and copywriting", group: DM, about: "Content that explains what you do and brings people in." },
  { re: /\b(email marketing|whatsapp marketing)\b/, label: "email and WhatsApp marketing", group: DM, about: "Campaigns sent straight to your customers." },
  { re: /\bdigital marketing\b/, label: "digital marketing", group: DM, about: "SEO, social media, paid ads, content, email and WhatsApp campaigns, and conversion analytics." },
];

function services(found: Service[], t: string): Direct {
  const more = (s: Service) => ({ label: `${s.group} services`, href: `/services#${areaSlug(s.group)}` });
  const first = found[0];
  const id = `item:${first.label}`;
  const names = and(found.map((s) => s.label));
  if (ASK.price.test(t)) return say(id, `The cost of ${names} depends on the scope: features, integrations and timeline. Share your requirement and the team will send an estimate.`, { label: "Get a quote", href: "/contact" }, WHATSAPP);
  if (ASK.time.test(t)) return say(id, `The time for ${names} depends on the size of the work. After a short discovery call you get a plan with milestones.`, { label: "Discuss your timeline", href: "/contact" }, WHATSAPP);
  if (ASK.meaning.test(t) && first.meaning) return say(id, `${first.meaning}\nWe offer ${first.label}. ${first.about}`, more(first), ENQUIRY);
  if (found.length > 1) return say(id, `Yes, we cover these:\n${found.slice(0, 4).map((s) => `- ${s.label}: ${s.about}`).join("\n")}`, more(first), ENQUIRY);
  return say(
    id,
    `Yes, we do ${first.label}. ${first.about} If this is for your business, share the modules or process you want covered and we'll send a clear proposal.`,
    more(first),
    ENQUIRY,
    WHATSAPP,
  );
}

/* ------------------------------------------------------------------ technologies */

const USED: [string, RegExp][] = [
  ["React", /\breact\b/],
  ["Angular", /\bangular\b/],
  [".NET", /\bdotnet\b/],
  ["Java", /\bjava\b/],
  ["Flutter", /\bflutter\b/],
  ["LangGraph", /\blanggraph\b/],
  ["n8n", /\bn8n\b/],
  ["AWS", /\baws\b/],
  ["Azure", /\bazure\b/],
  ["GCP", /\b(gcp|google cloud)\b/],
  ["Kubernetes", /\b(kubernetes|k8s)\b/],
  ["WordPress", /\bwordpress\b/],
];
const UNLISTED: [string, RegExp][] = [
  ["Python", /\bpython\b/],
  ["PHP", /\b(php|laravel)\b/],
  ["Node.js", /\bnode( js)?\b/],
  ["Vue", /\bvue\b/],
  ["Swift", /\bswift\b/],
  ["Kotlin", /\bkotlin\b/],
  ["React Native", /\breact native\b/],
  ["Docker", /\bdocker\b/],
  ["Jenkins", /\bjenkins\b/],
  ["Salesforce", /\bsalesforce\b/],
  ["SAP", /\bsap\b/],
  ["Shopify", /\bshopify\b/],
  ["blockchain", /\bblockchain\b/],
  ["game development", /\b(games?|unity)\b/],
];
const USE = /\b(use|using|work with|know|do|does|have|support|build|develop|experience|expert|developers?)\b/;

function technology(t: string): Direct | null {
  if (!USE.test(t) || ASK.price.test(t) || ASK.meaning.test(t)) return null;
  const stack = { label: "See services", href: "/services" };
  const missing = UNLISTED.find(([, re]) => re.test(t));
  if (missing) return say("tech", `${missing[0]} isn't on our published list, so I can't confirm it. Our team can tell you quickly.`, WHATSAPP, ENQUIRY);
  const used = USED.filter(([, re]) => re.test(t)).map(([n]) => n);
  return used.length ? say("tech", `Yes, we work with ${and(used)}.`, stack, ENQUIRY) : null;
}

/* ------------------------------------------------------------------ countries and offices */

const PLACES: [string, RegExp][] = [
  ["India", /\b(india|puducherry)\b/],
  ["UAE", /\b(uae|dubai|emirates)\b/],
  ["USA", /\b(usa|united states|america)\b/],
  ["UK", /\b(uk|united kingdom|england|london)\b/],
  ["Oman", /\boman\b/],
  ["Malaysia", /\bmalaysia\b/],
  ["Singapore", /\bsingapore\b/],
  ["Australia", /\baustralia\b/],
];
const ELSEWHERE = /\b(chennai|bangalore|bengaluru|mumbai|delhi|hyderabad|coimbatore|canada|germany|france|japan|china|saudi|qatar|kuwait|bahrain|sri lanka|europe|africa|new zealand|netherlands)\b/;
const OFFICE = /\b(offices?|address|located|location|locations|branch|visit|where)\b/;
const title = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

/** "your location" / "location link" are about the offices, even if an earlier message was about something else */
function officeMaps(t: string): Direct | null {
  if (/\b(e ?mail|mail)\b/.test(t)) return null;
  if (!/\b(location|locations|address|map|maps|direction|directions|where are you|google map)\b/.test(t)) return null;
  if (ELSEWHERE.test(t) || PLACES.some(([, re]) => re.test(t))) return null;
  const contact = { label: "Contact & directions", href: "/contact" };
  const buttons = SITE.offices.map((o) => ({ label: `${o.country.split("·")[0].trim()} map`, href: o.maps }));
  return say(
    "offices",
    `Our offices:\n${SITE.offices.map((o) => `- ${o.country}: ${o.address}`).join("\n")}\n\nThe map links are on the buttons below.`,
    ...buttons,
    contact,
  );
}

function place(t: string): Direct | null {
  const contact = { label: "Contact & directions", href: "/contact" };
  const other = t.match(ELSEWHERE)?.[0];
  if (other) {
    const india = /chennai|bangalore|bengaluru|mumbai|delhi|hyderabad|coimbatore/.test(other);
    if (OFFICE.test(t)) return say("offices", `We don't list an office in ${title(other)}. Our offices are in Puducherry (India) and Dubai (UAE)${india ? "; Puducherry is the nearest" : ""}.`, contact, WHATSAPP);
    return say("countries", `${title(other)} isn't on our published list. We work remotely across time zones, so do ask the team.`, ENQUIRY, WHATSAPP);
  }
  const hit = PLACES.find(([, re]) => re.test(t));
  if (!hit) return null;
  const office = SITE.offices.find((o) => o.country.startsWith(hit[0]));
  if (OFFICE.test(t)) {
    if (office) return say("offices", `Our ${hit[0]} office: ${office.address}`, { label: "Open in Maps", href: office.maps }, contact);
    return say("offices", `We don't have an office in ${hit[0]}, but we do work with clients there. Our offices are in Puducherry (India) and Dubai (UAE).`, contact, ENQUIRY);
  }
  const done = CLIENTS.filter((c) => new RegExp(`\\b${hit[0]}\\b`, "i").test(`${c.sector} ${c.note ?? ""}`)).map((c) => c.name);
  return say("countries", `Yes, we work with clients in ${hit[0]}.${done.length ? ` Projects there include ${and(done.slice(0, 3))}.` : ""}${office ? ` We also have an office there.` : ""}`, ENQUIRY, done.length ? PROJECTS : contact);
}

/* ------------------------------------------------------------------ company facts and contact details */

function fact(t: string): Direct | null {
  const about = { label: "About us", href: "/about" };
  const f = (reply: string, ...a: Direct["actions"]) => say("fact", reply, ...(a.length ? a : [about, ENQUIRY]));
  if (/\b(founder|ceo|owner|who (started|founded|runs|leads|owns)|managing director)\b/.test(t)) return f("Netkathir was founded by Maraimani Chakkaravarthy, our Founder and Chief Executive Officer.");
  if (/\b(when|which year|what year)\b.*\b(founded|started|established|began|incorporated)\b|\b(founding year|established in|since when)\b/.test(t)) return f("Netkathir started in 2015.");
  if (/\b(how many years|years of experience|how old|how long have you)\b|\btimeline have you\b/.test(t)) return f(`We've been building software since 2015, which is ${new Date().getFullYear() - 2015} years.`);
  if (/\b(team size|how many (people|employees|engineers|developers|staff)|how big)\b/.test(t)) return f("We're a team of 50+ engineers.");
  if (/\bhow many countries\b/.test(t)) return f(`We work with clients in ${COUNTRIES.length} countries: ${COUNTRIES.join(", ")}.`);
  if (/\bhow many offices\b/.test(t)) return f("We have two offices: Puducherry, India (headquarters) and Dubai, UAE.", { label: "Contact & directions", href: "/contact" });
  if (/\bhow many (projects|clients)\b/.test(t)) return f(`Our Projects page features ${CLIENTS.length} selected projects.`, PROJECTS, ENQUIRY);
  if (/\bhow many products\b/.test(t)) return f(`Three are available now (${and(PRODUCTS.filter((p) => p.live).map((p) => p.name))}) and ${and(PRODUCTS.filter((p) => !p.live).map((p) => p.name))} is coming soon.`, { label: "See products", href: "/products" });
  if (/\biso\b|\b27001\b/.test(t)) return f("Yes, Netkathir is ISO 27001 certified (information security management).");
  if (/\bnda\b|\bnon disclosure\b/.test(t)) return f("Yes, we're happy to sign an NDA before you share your idea.", ENQUIRY, WHATSAPP);
  if (/\b(working hours|office hours|timings?|what time|open on|weekend|sunday|saturday)\b/.test(t)) return f("Our working hours aren't published. Message us any time by email or WhatsApp; the team replies within 24 hours.", WHATSAPP, ENQUIRY);
  const social = Object.entries(SITE.social).find(([n]) => new RegExp(`\\b${n.toLowerCase()}\\b`).test(t) && /\b(your|page|profile|link|follow|id|handle)\b/.test(t));
  if (social) return f(`Our ${social[0]} page: ${social[1]}`, { label: social[0], href: social[1] });
  // one contact detail asked for: give just that one
  const wantsMail = /\b(e ?mail|mail id|email id|email address)\b/.test(t) && !/\bmarketing\b/.test(t);
  const wantsPhone = /\b(phone|phones|mobile|cell|telephone)\b/.test(t) || /\b(contact|phone|mobile|ph|mob)\s+(no|num|number)\b/.test(t) || /\b(your|ur)\s+(no|number|phone|mobile)\b/.test(t) || /\bcall you\b/.test(t);
  const wantsChat = /\bwhatsapp\b/.test(t) && !/\bmarketing\b/.test(t);
  if (wantsMail && !wantsPhone && !wantsChat) return say("contact", `Email us at ${SITE.email}`, { label: "Email us", href: `mailto:${SITE.email}` }, ENQUIRY);
  if (wantsChat && !wantsMail) return say("contact", "Our WhatsApp number is +91 83008 89729.", WHATSAPP);
  if (wantsPhone && !wantsMail) return say("contact", `Call us on ${SITE.phones.join(" or ")}. WhatsApp is +91 83008 89729.`, { label: `Call ${SITE.phones[1]}`, href: `tel:${SITE.phones[1].replace(/\s/g, "")}` }, WHATSAPP);
  return null;
}

/* ------------------------------------------------------------------ putting it together */

const careers = /\b(job|jobs|career|careers|vacancy|internship|intern|fresher|resume|cv|hiring)\b/;

function about(t: string): Direct | null {
  if (careers.test(t)) return null;
  const maps = officeMaps(t);
  if (maps) return maps;
  const f = fact(t);
  if (f) return f;
  const p = Object.entries(PRODUCT_RE).find(([, re]) => re.test(t));
  if (p) return product(p[0], t);
  const c = CLIENT_RE.find(([, re]) => re.test(t));
  if (c) return client(c[0], t);
  const past = sector(t, "past");
  if (past) return past;
  const tech = technology(t);
  const found = SERVICES.filter((s) => s.re.test(t));
  // "do you use React / AWS?" is about the tool; "can you build a mobile app with Flutter?" is about the service
  if (tech && !(found.length && !/\b(use|using|work with|know|experience|expert|developers?)\b/.test(t))) return tech;
  const where = place(t);
  if (found.length) return services(found, t);
  // "can you build a school system?" has no named service, so answer from the closest delivered work
  const built = sector(t, "build");
  if (built) return built;
  return where;
}

/** short follow-ups ("how much is it?", "does it have payroll?") are about the last thing the visitor named */
const FOLLOW = /\b(it|its|that|this|them|those|one)\b/;
const named = (t: string) => Object.values(PRODUCT_RE).some((re) => re.test(t)) || CLIENT_RE.some(([, re]) => re.test(t)) || SERVICES.some((s) => s.re.test(t));
// a new subject in this message ("location link") must not be answered as a follow-up about the previous service
const FRESH = /\b(location|locations|address|office|offices|map|maps|direction|directions|contact|phone|mobile|email|mail|whatsapp)\b/;

export function direct(t: string, earlier: string[] = []): Direct | null {
  const own = about(t);
  if (own) return own;
  const detail = ASK.price.test(t) || ASK.time.test(t) || ASK.link.test(t) || ASK.demo.test(t) || ASK.features.test(t) || ASK.platform.test(t);
  if (!named(t) && !FRESH.test(t) && (FOLLOW.test(t) || (detail && t.split(" ").length <= 5))) {
    for (let i = earlier.length - 1; i >= 0; i--) {
      const prev = earlier[i];
      const p = Object.entries(PRODUCT_RE).find(([, re]) => re.test(prev));
      if (p) return product(p[0], t);
      const c = CLIENT_RE.find(([, re]) => re.test(prev));
      if (c) return client(c[0], t);
      const s = SERVICES.filter((x) => x.re.test(prev));
      if (s.length && detail) return services(s, t);
    }
  }
  // "can I share the bill?" right after asking about a product: look in that product's features
  if (ASK.yesno.test(t)) {
    for (let i = earlier.length - 1; i >= 0; i--) {
      const p = Object.entries(PRODUCT_RE).find(([, re]) => re.test(earlier[i]));
      if (!p) continue;
      const r = product(p[0], t);
      return r?.reply.startsWith("Yes.") ? r : null;
    }
  }
  return null;
}
