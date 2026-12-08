import PageHero from "@/components/PageHero";
import { ProductsArt } from "@/components/PageArts";
import LiveProducts from "@/components/LiveProducts";
import ProductStory from "@/components/ProductStory";
import GobytStory from "@/components/GobytStory";
import { PRODUCTS } from "@/lib/data";
import ComingSoon from "@/components/ComingSoon";

export const metadata = { title: "Products | Netkathir Technologies" };

export default function Products() {
  return (
    <div className="relative isolate">
      <PageHero
        kicker="Products"
        accent
        title="Products Built by Netkathir"
        sub="GoByt, Garage Bill and HRMS: software we design, run and stand behind ourselves."
        art={<ProductsArt />}
      />
      <LiveProducts />

      <div className="space-y-6 pb-16 md:space-y-10">
        {PRODUCTS.map((p) => {
          // GoByt has its own story section in its brand colours
          if (p.name === "GoByt") return <GobytStory key={p.name} />;
          if (p.name === "Garage Bill" || p.name === "HRMS") return <ProductStory key={p.name} name={p.name} />;
          return <ComingSoon key={p.name} id={p.name.toLowerCase()} name={p.name} line={p.line} text={p.text} />;
        })}
      </div>
    </div>
  );
}
