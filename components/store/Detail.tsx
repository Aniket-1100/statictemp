"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Gallery } from "./Gallery";
import { bag } from "@/lib/store/bag";
import { wishlist, useWishlisted } from "@/lib/store/wishlist";
import { formatMoney } from "@/lib/format";
import { isSoldOut } from "@/data/products";
import type { Product, Size } from "@/lib/types";

export function SelectedDetail({product}: {product:Product}) {
  const index = Number(useSearchParams().get("colour"));
  return <Detail product={product} initial={product.colours[index]?index:0} key={index}/>;
}

export function Detail({product:p, initial=0}: {product:Product; initial?:number}) {
  const [colour,pick] = useState(initial);
  const [size,choose] = useState<Size | null>(p.sizes[0].size==="OS"?"OS":null);
  const [alt,flip] = useState(false);
  const [added,setAdded] = useState(0);
  const saved = useWishlisted(p.id);
  const variant = p.colours[colour];
  const {primary,alternate} = variant.images;
  const photo = alt && alternate ? alternate : primary;
  return <div className="detail">
    <div>
      <Gallery key={photo.base} photo={photo} number={String(p.index).padStart(2,"0")} />
      {alternate && <div className="store-meta mono">
        <button aria-pressed={!alt} onClick={()=>flip(false)}>01 / Look</button>
        <button aria-pressed={alt} onClick={()=>flip(true)}>02 / Detail</button>
      </div>}
    </div>
    <section className="store-buy">
      <h1 className="store-title">{p.name}</h1>
      <p className="mono">{formatMoney(p.price)}</p><p>{p.material}</p>
      <div className="choices">{p.colours.map((c,i)=><button key={c.name} aria-pressed={colour===i} onClick={()=>{pick(i);flip(false);setAdded(0)}}>
        <i style={{background:c.hex}}/>{c.name}</button>)}</div>
      <Link href="/help/size-guide/">Size guide ↗</Link>
      <div className="choices">{p.sizes.map(s=><button key={s.size} disabled={!s.available} aria-pressed={size===s.size} onClick={()=>{choose(s.size);setAdded(0)}}>{s.size==="OS"?"One size":s.size}</button>)}</div>
      <button className="store-action" disabled={!size||isSoldOut(p)} onClick={()=>{if(size){bag.add(p.id,size,1,colour);setAdded(added+1)}}}>
        {isSoldOut(p)?"Sold out":size?"Add to bag +":"Select a size"}
      </button>
      <button aria-pressed={saved} onClick={()=>wishlist.toggle(p.id)}>{saved?"♥ Remove from wishlist":"♡ Save to wishlist"}</button>
      <div className="added-line" role="status">{added>0 && <Link key={added} href="/bag/">{added} added · View bag ↗</Link>}</div>
      <Link href="/help/shipping-returns/">Shipping &amp; returns &#8599;</Link>
    </section>
  </div>;
}
