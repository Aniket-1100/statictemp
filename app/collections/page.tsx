import { StorePage } from "@/components/store/StorePage";
import { Picture } from "@/components/ui/Picture";
import { COLLECTIONS } from "@/data/collections";
import Link from "next/link";

export const metadata = {title:"Collections",alternates:{canonical:"/collections/"}};
export default function Page(){
  return <StorePage title="Collections">
    <div className="edits">{COLLECTIONS.map(c=>
      <Link key={c.id} href={"/collections/"+c.slug+"/"}>
        <Picture image={c.image} sizes="(min-width:700px) 46vw, 94vw" />
        <span className="mono">{c.code} ↗</span><h2>{c.lines.join(" ")}</h2>
      </Link>
    )}</div>
  </StorePage>;
}
