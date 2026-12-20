"use client";
import {useState} from "react";
import {Picture} from "@/components/ui/Picture";
import type {ImageSource} from "@/lib/types";

export function Gallery({photo,number}:{photo:ImageSource;number:string}){
  const [zoom,setZoom]=useState(false);
  return <button type="button" className="photo" aria-pressed={zoom}
    aria-label={zoom?"Show full image":"Zoom product image"}
    onClick={()=>setZoom(!zoom)}
    onPointerMove={e=>{
      if(!zoom || e.pointerType!=="mouse")return;
      const el=e.currentTarget;
      const rect=el.getBoundingClientRect();
      el.style.setProperty("--pivot",(e.clientX-rect.left)+"px "+(e.clientY-rect.top)+"px");
    }}>
    <Picture image={photo} sizes={zoom?"100vw":"(min-width: 760px) 52vw, 94vw"} priority/>
    <span className="mono">SL / {number}</span>
    <span aria-hidden="true">{zoom?"−":"+"}</span>
  </button>;
}
