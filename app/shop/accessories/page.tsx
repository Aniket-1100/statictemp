import { StorePage } from "@/components/store/StorePage";
import { Catalog } from "@/components/store/Catalog";
import { PRODUCTS } from "@/data/products";

export const metadata = { title: "Accessories", alternates: { canonical: "/shop/accessories/" } };

export default function Page() {
  return <StorePage title="Accessories">
    <Catalog products={PRODUCTS.filter(p=>p.sizes.some(s=>s.size==="OS"))} />
  </StorePage>;
}
