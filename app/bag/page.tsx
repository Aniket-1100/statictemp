import { StorePage } from "@/components/store/StorePage";
import { Bag } from "@/components/store/Bag";

export const metadata = { title: "Your bag", alternates: { canonical: "/bag/" } };

export default function Page() {
  return <StorePage title="Your bag">
    <Bag />
  </StorePage>;
}
