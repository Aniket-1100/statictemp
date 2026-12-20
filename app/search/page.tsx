import { StorePage } from "@/components/store/StorePage";
import { Catalog } from "@/components/store/Catalog";
import { PRODUCTS } from "@/data/products";

export const metadata = { title: "Search", alternates: { canonical: "/search/" } };

export default function Page() {
  return <StorePage title="Search">
    <Catalog products={PRODUCTS} />
  </StorePage>;
}
