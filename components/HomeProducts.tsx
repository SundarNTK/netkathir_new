import { PRODUCTS } from "@/lib/data";
import ProductShowcase, { type ProductCard } from "@/components/ProductShowcase";

/**
 * Home page products band: every live product in one pinned, scroll-driven showcase (screen, name, a line about it, Explore).
 * The full stories stay on /products.
 */
const CARDS: Omit<ProductCard, "status">[] = [
  {
    name: "GoByt",
    img: "/images/gobyt/gobyt_web_1280.webp",
    logo: "/gobyt_logo_full_without_text-520.webp",
    wordmark: true,
    ratio: 1280/1443,
    phone: "/images/gobyt/explore-540.webp",
    text: "City discovery and travel app for places, activities, events and food, starting with Pondicherry.",
    href: "/products#gobyt",
    tags: ["Web", "Android"],
    accent: "#0f766e",
    tint: "#e2f4f0",
  },
  {
    name: "Garage Bill",
    img: "/images/garage-bill/GB_web_view.webp",
    logo: "/images/garage-bill/app-icon.webp",
    ratio: 1479/715,
    phone: "/images/garage-bill/GB_mobile_view01-540.webp",
    text: "Billing and customer records for garages and service centres, on web and mobile.",
    href: "/products#garage-bill",
    tags: ["Web", "Mobile"],
    accent: "#2563eb",
    tint: "#e3ecff",
  },
  {
    name: "HRMS",
    img: "/images/HRMS/HRMS_web_view01-1400.webp",
    lockup: "One platform for your people",
    ratio: 1400/632,
    phone: "/images/HRMS/HRMS_mobile01-540.webp",
    text: "Payroll, leave, attendance and recruitment in one platform, with IoT built in.",
    href: "/products#hrms",
    tags: ["Web", "IoT"],
    accent: "#15803d",
    tint: "#e1f3e4",
  },
];

export default function HomeProducts() {
  const cards: ProductCard[] = CARDS.map((c) => ({ ...c, status: PRODUCTS.find((p) => p.name === c.name)?.tag ?? "" }));
  const soon = PRODUCTS.filter((p) => !p.live).map((p) => ({ name: p.name, tag: p.tag }));
  return <ProductShowcase cards={cards} soon={soon} />;
}
