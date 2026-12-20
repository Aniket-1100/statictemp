"use client";
import {useRef, useState, Suspense, useSyncExternalStore} from "react";
import {useSearchParams} from "next/navigation";
import Link from "next/link";
import {LOOKS, DEFAULT_LOOK, getLook, isLookId} from "@/data/looks";
import {getProduct} from "@/data/products";
import {Picture} from "@/components/ui/Picture";
import type {LookId} from "@/lib/types";

function subscribe(callback:()=>void) {
  const observer=new MutationObserver(callback);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-look"]});
  return ()=>observer.disconnect();
}

function current(){
  const id=document.documentElement.dataset.look;
  return isLookId(id)?id:DEFAULT_LOOK;
}

// The hero owns the page palette. The film strip can preview a different look locally.
export function Exposure({feature=false}:{feature?:boolean}){
  const id=useSyncExternalStore(subscribe,current,()=>DEFAULT_LOOK);
  if(feature)return <Suspense fallback={<Spread initial={id} feature/>}><LinkedSpread fallback={id}/></Suspense>;
  return <Spread key={id} initial={id} feature={feature}/>;
}

function LinkedSpread({fallback}:{fallback:LookId}){
  const param=useSearchParams().get("look");
  const id=isLookId(param)?param:fallback;
  return <Spread key={id} initial={id} feature/>;
}

function Spread({initial,feature}:{initial:LookId;feature:boolean}){
  const [active,setActive]=useState(initial);
  const [pending,queue]=useState<LookId|null>(null);
  const root=useRef<HTMLElement>(null);
  const look=getLook(active);
  const product=getProduct(look.productId)!;
  const number="0"+look.index;
  return <section className="exposure" ref={root} aria-label="Signal Lost campaign" data-look={active}>
    <div className="film-meta mono">
      <span>SS27 / {feature?"Lookbook":"Signal Lost"}</span>
      <span aria-live="polite">{number} — {look.note}</span>
    </div>
    <div className="negative">
      {pending && <Picture key={pending} className="film-buffer" alt="" image={getLook(pending).model}
        sizes="(min-width:760px) 65vw, 110vw" loading="eager"
        onLoad={()=>{setActive(pending);queue(null)}} onError={()=>queue(null)}/>}
      <div className="film-art" key={active} aria-hidden="true">
        <div className="wide">
          <strong>{look.name}</strong>
          <Picture image={look.model} sizes="(min-width:760px) 65vw, 110vw" alt="" priority={feature}/>
        </div>
        <div className="crop">
          <Picture image={look.model} sizes="(min-width:760px) 65vw, 110vw" alt=""/>
          <b>{number}</b>
        </div>
      </div>
      <input type="range" min="0" max="100" defaultValue="64"
        aria-label="Reveal full look or close-up"
        onInput={e=>root.current?.style.setProperty("--split",e.currentTarget.value+"%")}/>
      <span className="seam" aria-hidden="true" />
    </div>
    <div className="film-tools">
      <div className="film-frames" aria-busy={!!pending} aria-label="Campaign frames" role="group">
        {LOOKS.map(l=><button key={l.id} onClick={()=>queue(active===l.id?null:l.id)}
          aria-pressed={active===l.id} aria-label={"Preview "+l.name} style={{background:l.colours.frame}}>
          <Picture image={l.thumb} sizes="64px" alt=""/>
        </button>)}
      </div>
      <Link href={"/product/"+product.slug+"/"}>{product.name} ↗</Link>
      {!feature && <Link href={"/lookbook/?look="+active} className="mono">Lookbook ↗</Link>}
    </div>
  </section>;
}
