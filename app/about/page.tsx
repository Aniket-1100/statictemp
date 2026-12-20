import { StorePage } from "@/components/store/StorePage";
import { Poster } from "@/components/store/Poster";
import { DROP, LOOKS } from "@/data/looks";
import { getProduct } from "@/data/products";
import Link from "next/link";

export const metadata = {title:"About",alternates:{canonical:"/about/"}};
export default function Page(){
  return <StorePage title="About STATIC" label={DROP.season+" / "+DROP.name}>
    <section className="guide"><h2>{DROP.manifesto}</h2><div><p>{DROP.story}</p><Link className="store-action" href="/lookbook/">Open lookbook ↗</Link></div></section>
    <div className="posters">{LOOKS.slice(0,2).map(look=>{
      const product=getProduct(look.productId);
      return product && <Poster key={look.id} look={look} slug={product.slug}/>;
    })}</div>
    <Link className="store-action" href="/collections/">Explore collections ↗</Link>
  </StorePage>;
}
