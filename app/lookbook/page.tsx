import {StorePage} from "@/components/store/StorePage";
import {Exposure} from "@/components/store/Exposure";
import {Poster} from "@/components/store/Poster";
import {LOOKS} from "@/data/looks";
import {getProduct} from "@/data/products";

export const metadata={title:"Lookbook",alternates:{canonical:"/lookbook/"}};
export default function Page(){
  return <StorePage label="Lookbook / SS27">
    <h1 className="sr-only">Signal Lost lookbook</h1>
    <Exposure feature />
    <h2 className="store-title">The line-up</h2>
    <div className="posters">{LOOKS.map(look=>
      <Poster key={look.id} look={look} slug={getProduct(look.productId)!.slug}/>
    )}</div>
  </StorePage>;
}
