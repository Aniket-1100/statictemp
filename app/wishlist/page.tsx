import { StorePage } from "@/components/store/StorePage";
import { Catalog } from "@/components/store/Catalog";
import { PRODUCTS } from "@/data/products";

export const metadata = { title: "Wishlist", alternates: { canonical: "/wishlist/" } };

export default function Page() {
  return <StorePage title="Wishlist">
    <Catalog products={PRODUCTS} saved />
  </StorePage>;
}
