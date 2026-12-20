"use client";
import { useState } from "react";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { useWishlist } from "@/lib/store/wishlist";
import { isSoldOut } from "@/data/products";
import type { Product } from "@/lib/types";

export function Grid({products}: {products: Product[]}) {
  return <ul className="products">{products.map(p =>
    <li key={p.id}><ProductCard product={p} sizes="(min-width: 1024px) 24vw, (min-width: 700px) 31vw, 47vw" /></li>
  )}</ul>;
}

export function Catalog({products, saved=false}: {products: Product[]; saved?: boolean}) {
  const ids = useWishlist();
  const [query,setQuery] = useState("");
  const [size,setSize] = useState("");
  const [sort,setSort] = useState("");
  const [colour,setColour] = useState("");
  const [price,setPrice] = useState("");
  const [available,setAvailable] = useState(false);
  const source = saved ? products.filter(p=>ids.includes(p.id)) : products;
  const results = source.filter(p=>{
    const text = [p.name,p.material,...p.colours.map(c=>c.name),...p.collections].join(" ").toLowerCase();
    return query.trim().toLowerCase().split(/\s+/).every(word=>text.includes(word))
      && (!available || !isSoldOut(p))
      && (!colour || p.colours.some(c=>c.name===colour))
      && (!price || p.price.amount<=Number(price))
      && (!size || p.sizes.some(s=>s.available && s.size===size));
  });
  if(sort==="stock") results.sort((a,b)=>Number(isSoldOut(a))-Number(isSoldOut(b)));
  else if(sort) results.sort((a,b)=>(a.price.amount-b.price.amount)*(sort==="low"?1:-1));
  if(!source.length) return <div className="store-copy"><p>Tap the heart on a piece to save it here on this device.</p><Link className="store-action" href="/shop/">Explore the drop ↗</Link></div>;
  return <>
    <div className="filters">
      <input type="search" aria-label="Search products" placeholder="Piece, fabric or colour" value={query} onChange={e=>setQuery(e.target.value)} />
      <select aria-label="Available size" value={size} onChange={e=>setSize(e.target.value)}>
        <option value="">All sizes</option>
        {Array.from(new Set(source.flatMap(p=>p.sizes.map(s=>s.size)))).map(s=><option key={s} value={s}>{s==="OS"?"One size":s}</option>)}
      </select>
      <select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="">Drop order</option><option value="low">Price ↑</option><option value="high">Price ↓</option><option value="stock">In stock first</option>
      </select>
    </div>
    <details className="refine">
      <summary className="mono">Refine {colour||price||available?" / active":""}</summary>
      <div className="filters">
        <select aria-label="Colour" value={colour} onChange={e=>setColour(e.target.value)}>
          <option value="">All colours</option>
          {Array.from(new Set(source.flatMap(p=>p.colours.map(c=>c.name)))).sort().map(c=><option key={c}>{c}</option>)}
        </select>
        <select aria-label="Maximum price" value={price} onChange={e=>setPrice(e.target.value)}>
          <option value="">Any price</option>
          {[2000,3000,4000,5000].map(n=><option key={n} value={n}>Up to INR {n}</option>)}
        </select>
        <label><input type="checkbox" checked={available} onChange={e=>setAvailable(e.target.checked)}/> In stock only</label>
      </div>
    </details>
    <div className="store-meta mono"><span role="status">{results.length} {results.length===1?"piece":"pieces"}</span>
      {(query||size||sort||colour||price||available) && <button onClick={()=>{setQuery("");setSize("");setSort("");setColour("");setPrice("");setAvailable(false)}}>Reset filters ×</button>}
    </div>
    {results.length ? <Grid products={results}/> : <p>No matches. Try another size or search term.</p>}
  </>;
}
