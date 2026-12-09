export const IMAGES = {
  logo: "/images/brand/netkathir-logo.webp",
  iso: "/images/brand/iso-27001-badge.webp",
  heroes: {
    services: "/images/hero/services-hero-bg.webp",
    products: "/images/hero/products-hero-bg.webp",
    projects: "/images/hero/project-hero-bg.webp",
    about: "/images/hero/aboutus-hero-bg.webp",
    contact: "/images/hero/contact-hero-bg.webp",
    garage: "/images/hero/garage-bill-hero-bg.webp",
  },
  garage: {
    icon: "/images/garage-bill/app-icon.webp",
    invoicing: "/images/garage-bill/digital-invoicing.jpg",
    owners: "/images/garage-bill/garage-owners.jpg",
    mechanics: "/images/garage-bill/mechanics.jpg",
  },
};

export const SITE = {
  name: "Netkathir Technologies",
  logo: IMAGES.logo,
  email: "admin@netkathir.com",
  phones: ["0413 2981038", "+91 83008 89729"],
  whatsapp: "https://wa.me/918300889729",
  social: {
    Facebook: "https://www.facebook.com/profile.php?id=61568604344718",
    Instagram: "https://www.instagram.com/netkathir_technologies/",
    LinkedIn: "https://in.linkedin.com/company/netkathirtechnologies",
  },
  offices: [
    {
      country: "India · HQ",
      // Shown on the contact card and used as the Maps search text (not raw coordinates).
      address: "No. 3, Third Cross Street, Jaya Nagar, Reddiyarpalayam, Puducherry 605010, India",
      // Business name + street so Maps opens the place card, not a bare lat/lng pin.
      maps:
        "https://www.google.com/maps/search/?api=1&query=Netkathir%20Technologies%20Pvt%20Ltd%2C%20No.%203%2C%20Third%20Cross%20Street%2C%20Jaya%20Nagar%2C%20Reddiyarpalayam%2C%20Puducherry%20605010",
    },
    {
      country: "UAE",
      address:
        "Meydan Grandstand, Shared Desk, 6th Floor, Meydan Road, Nad Al Sheba, Dubai, United Arab Emirates",
      maps:
        "https://www.google.com/maps/search/?api=1&query=Meydan%20Grandstand%2C%20Nad%20Al%20Sheba%2C%20Dubai%2C%20United%20Arab%20Emirates",
    },
  ],
};

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/products", label: "Products" },
  { href: "/projects", label: "Projects" },
  { href: "/blogs", label: "Blogs" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

export const SERVICE_GROUPS = [
  {
    name: "AI & GenAI",
    blurb: "Intelligence that connects to real workflows, from chatbots and RAG to agents and automation.",
    items: [
      "AI & Machine Learning Solutions",
      "Enterprise AI Chatbots & Virtual Assistants",
      "Retrieval-Augmented Generation (RAG) Solutions",
      "LLM Integration & Fine-Tuning",
      "AI Workflow & Process Automation",
      "Intelligent Business Analytics with AI",
      "AI Agent Development",
    ],
  },
  {
    name: "Enterprise Software",
    blurb: "Products and platforms built to carry your operations, including IoT in HRMS and AWS IoT door access.",
    items: [
      "SaaS Product Development",
      "Enterprise Application Development",
      "Web Application Development (React, Angular, .NET, Java)",
      "Mobile App Development (Flutter)",
      "ERP & CRM Development / Integration",
      "IoT Solutions",
    ],
  },
  {
    name: "Cloud & DevOps",
    blurb: "Infrastructure and pipelines that never slow you down.",
    items: ["Cloud Solutions & Migration", "DevOps & CI/CD"],
  },
  {
    name: "Digital Transformation",
    blurb: "Strategy and architecture for the next decade of your business.",
    items: [
      "IT Consulting & Digital Transformation",
      "Enterprise Architecture Consulting",
      "Legacy Application Modernization",
      "Technology Strategy Consulting",
    ],
  },
  {
    name: "Digital Marketing",
    blurb: "Campaigns that bring the right customers to the software we build with you.",
    items: [
      "Search Engine Optimization (SEO)",
      "Social Media Marketing",
      "Performance Marketing & Paid Ads",
      "Content Marketing & Copywriting",
      "Email & WhatsApp Marketing",
      "Analytics & Conversion Optimization",
    ],
  },
];

export const PRODUCTS = [
  {
    name: "GoByt",
    tag: "Available Now",
    line: "Discover More. Experience More.",
    text: "A smart city discovery and travel experience platform for destinations, activities, events, food and travel services, starting with Pondicherry.",
    detail:
      "GoByt brings tourist attractions, hidden places, activities, local events, restaurants and travel services into one place. Tourists and residents can browse by category, plan a trip, save favourites and get navigation, with Tamil and French phrase help for the journey. It is built to connect travellers, local communities, event organisers and businesses, beginning with Pondicherry and the places around it. The Android app is on Google Play.",
    live: true,
    site: "https://www.gobyt.in/",
    logo: true,
    image: "/gobyt_logo_full_without_text-520.webp",
    icon: "",
    web: "/images/gobyt/gobyt_web_1280.webp",
    shots: ["/images/gobyt/explore.jpg", "/images/gobyt/place.jpg", "/images/gobyt/itinerary.jpg"],
    play: "https://play.google.com/store/apps/details?id=com.gobyt.app",
    meta: ["Web & Android", "Pondicherry", "Travel & tourism"],
    features: [
      { title: "Tourist destinations", text: "Beaches, landmarks, museums, heritage sites, nature spots and quieter places, with the details that help you decide where to go." },
      { title: "Activities & experiences", text: "Adventure, outdoor and water sports, cultural experiences, entertainment and other things to do." },
      { title: "Events & festivals", text: "Upcoming festivals, exhibitions, parties and cultural programmes, with registration where an event supports it." },
      { title: "Food & dining", text: "Restaurants, cafes and local kitchens, browsed by the kind of meal you are looking for." },
      { title: "Travel & rentals", text: "Local transport and bike rental information so a destination is easier to get around." },
      { title: "Nearby discovery", text: "Places and things to do based on where you are, so exploring the area around you is straightforward." },
      { title: "Search & categories", text: "Find places, activities, events and services by search or by category." },
      { title: "Trip planning", text: "Lay stops out on a trip timeline and shape a more organised day." },
      { title: "Favourites & navigation", text: "Save places for later and open directions to the ones you pick." },
      { title: "Travel assistance", text: "Everyday Tamil and French phrases with audio, plus emergency contacts for the journey." },
    ],
    benefits: [
      "One place for destinations, activities, events, food and travel services.",
      "Popular sights and lesser-known places, side by side.",
      "Easier discovery for visitors, and a clearer shop window for local businesses and event organisers.",
      "A simple way to organise a trip and then go.",
    ],
  },
  {
    name: "Garage Bill",
    tag: "Available Now",
    line: "Wrenches to Wallets",
    text: "Billing and workshop management built for garages and service centres.",
    detail:
      "Garage Bill keeps a workshop's billing in one place: customer bills with items, quantities and rates, what has been paid and what is still pending, and masters for items and services. The admin panel runs on the web and the app goes in the mechanic's pocket.",
    live: true,
    image: IMAGES.garage.invoicing,
    icon: IMAGES.garage.icon,
    // real screens: the web admin panel, and the mobile app (bill list in the centre, a bill beside it, the login on the other side)
    web: "/images/garage-bill/GB_web_view.webp",
    phones: ["/images/garage-bill/GB_mobile_view01-540.webp", "/images/garage-bill/GB_mobile_view03-540.webp", "/images/garage-bill/GB_mobile_view02-540.webp"],
    shots: [IMAGES.garage.owners, IMAGES.garage.mechanics],
    tone: { a: "#15803d", b: "#84cc16", c: "#0f3d22" },
    meta: ["Web & Android", "Garages & service centres", "Billing"],
    features: [
      { title: "Bills & invoices", text: "Raise a bill with items, quantities and rates, and see the total, the amount paid and the balance left." },
      { title: "Pending, completed & recent", text: "Customer bills sorted into Recent, Pending and Completed, so unpaid work is easy to find." },
      { title: "Search", text: "Search by customer name or bill number straight from the list." },
      { title: "Edit & share", text: "Correct a bill after the fact and share it with the customer." },
      { title: "Item master", text: "Keep the parts and items you sell in one list, with their status and details." },
      { title: "Service master", text: "A master list of the services the workshop offers, ready to add to a bill." },
      { title: "Transactions", text: "Every payment against a bill, with the date, the mode and the amount." },
      { title: "Admin dashboard", text: "Registered users, today's active users, mobile sessions and master items at a glance." },
    ],
    benefits: [
      "Billing, items and services in one place.",
      "Pending balances visible at a glance.",
      "A web admin panel and a mobile app, on the same data.",
      "Built for garages and service centres.",
    ],
  },
  {
    name: "HRMS",
    tag: "Available Now",
    line: "People operations, simplified",
    text: "Payroll, leave, attendance, recruitment and performance in one platform, with IoT configured into HRMS.",
    detail: "The IoT side of HRMS is configured by Netkathir, so connected devices sit in the same system as payroll, leave, attendance, recruitment and performance.",
    live: true,
    image: IMAGES.heroes.products,
    icon: "",
    // real screens: the web dashboard, and the mobile app (home in the centre, this month's attendance beside it)
    web: "/images/HRMS/HRMS_web_view01-1400.webp",
    web2: "/images/HRMS/HRMS_web_view02-1400.webp",
    phones: ["/images/HRMS/HRMS_mobile01-540.webp", "/images/HRMS/HRMS_mobile02-540.webp"],
    shots: [] as string[],
    tone: { a: "#16a34a", b: "#34d399", c: "#064e3b" },
    meta: ["Web & mobile", "Payroll · Leave · Attendance", "IoT enabled"],
    features: [
      { title: "Attendance & punch-in", text: "Clock in from the app, with the location recorded on each punch, and see who is in, late or on leave today." },
      { title: "Leave & approvals", text: "Leave requests and team approvals are handled in the same platform, with pending approvals surfaced on the dashboard." },
      { title: "Payroll", text: "Payroll sits in the same platform as attendance and leave, so the numbers come from one place." },
      { title: "Recruitment", text: "Recruitment is part of the same platform as the rest of your people data." },
      { title: "Performance", text: "Performance is tracked alongside the rest of the people data." },
      { title: "IoT office door", text: "The IoT side is configured by Netkathir, so an office door opens from the dashboard and connected devices sit beside payroll and attendance." },
      { title: "Events & announcements", text: "Events and announcements for the team, with kudos built in." },
      { title: "Reports", text: "Reports across the modules, with projects and operations alongside." },
    ],
    benefits: [
      "Payroll, leave, attendance, recruitment and performance in one platform.",
      "Connected devices (IoT) in the same system.",
      "A web dashboard for admins and a mobile app for the team.",
      "Configured and supported by Netkathir.",
    ],
  },
  {
    name: "Coolie",
    tag: "Coming Soon",
    line: "Something new is on its way",
    text: "Our next product is in the works. Stay tuned.",
    live: false,
    image: IMAGES.heroes.garage,
    icon: "",
    shots: [] as string[],
  },
];

/** Selected client work: the first six get the large cards on the Projects page, and all of them ride in the pinned reel. */
export type Client = { name: string; logo: string; sector: string; note?: string; status?: string };
const L = "/images/clients/trim/";
export const CLIENTS: Client[] = [
  { name: "WhyScience", logo: `${L}why-science.webp`, sector: "Education", note: "“We were looking for a technology partner who could serve as a virtual IT department who would help us with our online education platform. Netkathir has offered several best-fit solutions tailored to our needs and priorities. Netkathir's systematic, empathetic and professional approach to delivering services is outstanding.”" },
  { name: "Nurtem", logo: `${L}nurtem.webp`, sector: "Education · Marketplace", note: "A learning marketplace for classes, camps and NEET/JEE coaching, with booking, assessments, attendance and payments." },
  { name: "Vigilnz", logo: `${L}vigilnz.svg`, sector: "Cybersecurity · AI", note: "Finds and reduces risk across code, containers, infrastructure and AI systems, from SBOM to agent protection." },
  { name: "Bastion Data Solutions", logo: `${L}bastion-data-solutions.webp`, sector: "Cloud · Cybersecurity", note: "A WordPress site for Bastion’s cloud, DevOps, cybersecurity and AI security services, with a consultation form." },
  { name: "MedConnect AI", logo: `${L}medconnect-ai.webp`, sector: "Healthcare · AI", note: "An AI clinical operating system that digitises patient visits and automates workflows across Australia and India." },
  { name: "Aafiya PDOMS", logo: `${L}fit/aafiya.webp`, sector: "Healthcare · Diet orders", note: "Hospital diet planning and bed-wise meal ordering, with tracking and reports for daily food service." },
  { name: "HEB", logo: `${L}fit/heb.webp`, sector: "Temple services · Bookings", note: "Online temple and pooja bookings for the Hindu Endowments Board, with POS kiosks and admin reports." },
  { name: "APPGM", logo: `${L}appgm.webp`, sector: "Portal · Malaysia", note: "A project portal for applications, approvals, MOUs, milestone payments and monthly reporting in Malaysia." },
  { name: "Sri Siva Durga Temple", logo: `${L}fit/sri-siva-durga.webp`, sector: "Temple management", note: "Temple sales, service bookings, hall reservations and NETS/PayNow payments across admin, POS and customer panels." },
  { name: "Golden Marine Harvest", logo: `${L}golden-marine.webp`, sector: "HR & payroll", note: "A central HR and payroll system for employees, loans and HR transactions, with full reporting." },
  { name: "Meena Fiberglas Industries", logo: `${L}fit/meena-fiberglas.webp`, sector: "Manufacturing ERP", note: "An ERP for tender sales, suppliers, procurement, inventory and production, with clearer master data." },
  { name: "Azibo", logo: `${L}fit/azibo.webp`, sector: "Apparel & textile ERP", note: "A multi-tenant ERP for apparel makers: orders, approvals, material planning, purchasing and inventory." },
  { name: "Shri Padhmam Industries", logo: `${L}fit/shri-padhmam.webp`, sector: "HRMS & ERP", status: "In development", note: "HRMS and ERP for attendance, leave, payroll and branch operations, with role-based access and reports." },
  { name: "ExpressBazaar", logo: `${L}fit/expressbazaar.webp`, sector: "eCommerce · UK", note: "A multi-vendor marketplace for Asian foods and spices, with Zoho POS, synced stock and payments." },
  { name: "SwiftGoo", logo: `${L}fit/swiftgo.webp`, sector: "Delivery platform", note: "An end-to-end delivery platform for customers, vendors, drivers, orders, payments and operations." },
  { name: "Marsden Eye Care", logo: `${L}fit/marsden-eye-care.webp`, sector: "Healthcare · Australia", note: "VIP.net integration that moves patient, appointment and booking data across clinics in Australia." },
  { name: "Dressi", logo: `${L}dressi.webp`, sector: "Mobile app · AI fashion", note: "A mobile app that analyses outfit photos with AI and suggests looks, tips and fashion recommendations." },
  { name: "Hands Engineering", logo: `${L}fit/hands-engineering.webp`, sector: "Corporate website", note: "A WordPress site covering company profile, engineering strengths, repairs and machining solutions." },
  { name: "HH Services", logo: `${L}hh-services.webp`, sector: "Cleaning · Australia", note: "A WordPress website presenting commercial and domestic cleaning solutions across Australia." },
  { name: "Auroville Learning", logo: `${L}auroville-learning.webp`, sector: "Education" },
  { name: "Aurodhan", logo: `${L}aurodhan.webp`, sector: "Art & Culture", note: "A WordPress site for Aurodhan Art Gallery, showcasing art and cultural programmes with its vision and mission." },
  { name: "Everest Engineering Group", logo: `${L}everest-engineering.webp`, sector: "Marine · Industrial", note: "A corporate site for marine and industrial insulation, cladding, repair and maintenance in Singapore." },
];

export const TESTIMONIALS = [
  {
    org: "Buvna · APPGM",
    client: "APPGM",
    title: "A programme portal, delivered end to end",
    place: "Malaysia",
    metric: { value: "End to end", label: "from first workshop to live portal" },
    text: "“We had the privilege of collaborating with Netkathir Technologies in the development of a web-based project management application for a Malaysia-based social impact initiative. From project initiation through to deployment, the Netkathir team demonstrated a high level of professionalism, technical competence, and commitment to delivery excellence. We highly recommend Netkathir Technologies as a reliable and capable technology partner, particularly for organizations managing complex, impact-driven digital solutions.”",
    who: "Buvna, APPGM",
  },
  {
    org: "HEB",
    client: "HEB",
    title: "Bookings that held up under load",
    place: "Singapore",
    metric: { value: "1,000+", label: "concurrent bookings handled without a hitch" },
    text: "“The firewalking system went live yesterday with over 1,000 bookings done as of now, a fantastic milestone. A big thank you for your hard work and sustained efforts in getting the system into shape. Your commitment, positive attitude, and character throughout the development cycle have been truly commendable. Together with the HEB IT Team, you have delivered a smooth, reliable, and flawless system of such high complexity, an achievement to be proud of.”",
    who: "Tirupura Sundaram Shanmugam, HEB",
  },
  {
    org: "WhyScience",
    client: "WhyScience",
    title: "A learning platform for curious minds",
    place: "Worldwide",
    metric: { value: "Global", label: "online platform for curious learners" },
    text: "“We were looking for a technology partner who could serve as a virtual IT department who would help us with our online education platform. Netkathir has offered several best-fit solutions tailored to our needs and priorities. Netkathir's systematic, empathetic and professional approach to delivering services is outstanding.”",
    who: "Yvonne Kielhorn, Ph.D., WhyScience",
  },
];

/** Where Netkathir works. The map, the globe and the stats all read this one list, so a country is never named twice from two different sources. */
export const PRESENCE: { name: string; lon: number; lat: number; hq?: boolean }[] = [
  { name: "India (HQ)", lon: 79.8, lat: 11.9, hq: true },
  { name: "USA", lon: -98, lat: 39 },
  { name: "UK", lon: -1.5, lat: 52.8 },
  { name: "UAE", lon: 54.4, lat: 24.6 },
  { name: "Oman", lon: 57.6, lat: 21.2 },
  { name: "Malaysia", lon: 101.7, lat: 4.2 },
  { name: "Singapore", lon: 103.8, lat: 1.3 },
  { name: "Australia", lon: 134, lat: -25 },
];

export const COUNTRIES = PRESENCE.map((p) => p.name);

export const VALUES = [
  ["Innovation", "We explore what's next and ship what works."],
  ["Collaboration", "We build with clients, not just for them."],
  ["Technology", "Right tools, modern engineering, no hype."],
  ["Growth", "Our growth is measured by yours."],
];

/** the 960 px copy of a hero picture, for cards that are never shown full width (a 1920 px decode costs a visible hitch) */
export const cardImg = (src: string) => src.replace(/\.webp$/, "-card.webp");
