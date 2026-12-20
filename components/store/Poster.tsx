"use client";
import Link from "next/link";
import { Picture } from "@/components/ui/Picture";
import type { Look } from "@/lib/types";

export function Poster({look,slug}:{look:Look;slug:string}) {
  return <Link className="poster" href={"/product/"+slug+"/"}
    style={{background:look.colours.frame,color:look.id==="signal"||look.id==="noise"?"#111":"white"}}
    onPointerMove={e=>{
      if(e.pointerType!=="mouse" || !matchMedia("(prefers-reduced-motion: no-preference) and (hover:hover)").matches) return;
      const el=e.currentTarget;
      const rect=el.getBoundingClientRect();
      el.style.setProperty("--turn",((e.clientX-rect.left)/rect.width-.5)*10+"deg");
      el.style.setProperty("--pitch",(.5-(e.clientY-rect.top)/rect.height)*8+"deg");
    }}
    onPointerLeave={e=>{
      e.currentTarget.style.removeProperty("--turn");
      e.currentTarget.style.removeProperty("--pitch");
    }}>
    <span className="mono">0{look.index} / {look.note}</span>
    <strong>{look.name}</strong>
    <Picture image={look.model} sizes="(min-width: 760px) 36vw, 80vw" priority={look.index===1}/>
    <svg className="proof-mark" aria-hidden="true" viewBox="0 0 120 84" fill="none" stroke="currentColor">
      <path strokeWidth="2.5" pathLength="1" d="M105 20C67 -4 5 20 6 52C8 89 119 64 113 27Q99 3 49 17M15 76L109 55" />
    </svg>
    <span className="mono">Shop {look.name} ↗</span>
  </Link>;
}
