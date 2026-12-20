import { StorePage } from "@/components/store/StorePage";
import { Catalog } from "@/components/store/Catalog";
import { PRODUCTS } from "@/data/products";

export const metadata = { title: "All pieces", alternates: { canonical: "/shop/" } };

export default function Page() {
  return <StorePage title="All pieces">
    <Catalog products={PRODUCTS} />
  </StorePage>;
}
