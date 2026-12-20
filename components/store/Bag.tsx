"use client";
import Link from "next/link";
import { Picture } from "@/components/ui/Picture";
import { bag,useBagLines } from "@/lib/store/bag";
import { getProduct } from "@/data/products";
import { formatMoney } from "@/lib/format";
import { CONTACT_EMAIL } from "@/lib/config";

export function Bag() {
  const lines = useBagLines().flatMap(line=>{
    const product = getProduct(line.productId);
    return product ? [{...line,product}] : [];
  });
  const total = lines.reduce((sum,l)=>sum+l.product.price.amount*l.qty,0);
  const summary = lines.map(l=>l.qty+" × "+l.product.name+" / "+l.product.colours[l.colour].name+" / "+l.size).join("\n");
  if(!lines.length) return <div className="store-copy"><p>Your bag is empty.</p><Link className="store-action" href="/shop/">Shop Drop 01 ↗</Link></div>;
  return <div className="detail">
    <ul>{lines.map(({product:p,size,colour,qty})=>{
      const variant = p.colours[colour];
      return <li className="bag-line" key={p.id+size+colour}>
        <Picture image={variant.images.primary} sizes="120px" />
        <div><Link href={"/product/"+p.slug+"/?colour="+colour}>{p.name}</Link>
          <p>{variant.name} / {size}</p>
          <div className="choices">
            <button aria-label={"Decrease "+p.name} disabled={qty===1} onClick={()=>bag.setQty(p.id,size,qty-1,colour)}>−</button>
            <span key={qty} className="quantity">{qty}</span><button aria-label={"Increase "+p.name} onClick={()=>bag.setQty(p.id,size,qty+1,colour)}>+</button>
            <button onClick={()=>bag.remove(p.id,size,colour)}>Remove</button>
          </div>
          <p className="mono">{formatMoney(p.price.amount*qty)}</p>
        </div>
      </li>;
    })}</ul>
    <aside className="store-buy receipt">
      <span className="mono">SL / Bag summary</span>
      <h2 className="store-title" aria-live="polite">{formatMoney(total)}</h2>
      <p>Subtotal in INR. Online checkout is unavailable. Your bag stays on this device.</p>
      <a className="store-action" download="static-bag.txt" href={"data:text/plain;charset=utf-8,"+encodeURIComponent(summary+"\nSubtotal "+formatMoney(total))}>Download bag ↓</a>
      {CONTACT_EMAIL && <a href={"mailto:"+CONTACT_EMAIL+"?subject=Drop%2001&body="+encodeURIComponent(summary)}>Ask about these pieces ↗</a>}
      <Link href="/shop/">Continue shopping ↗</Link>
    </aside>
  </div>;
}
