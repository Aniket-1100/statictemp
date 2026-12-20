import { StorePage } from "@/components/store/StorePage";
import { Catalog } from "@/components/store/Catalog";
import { NEW_IN } from "@/data/products";

export const metadata = { title: "New in", alternates: { canonical: "/new-in/" } };

export default function Page() {
  return <StorePage title="New in">
    <Catalog products={NEW_IN} />
  </StorePage>;
}
