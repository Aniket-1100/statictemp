import Link from "next/link";
import {LOOKS} from "@/data/looks";
import {Picture} from "@/components/ui/Picture";

export function ContactStrip(){
  return <nav className="contact-strip" aria-label="Campaign portraits">
    {LOOKS.map(l=><Link prefetch={false} key={l.id} href={"/lookbook/?look="+l.id} data-look={l.id} aria-label={"View "+l.name+" in lookbook"}>
      <Picture image={l.thumb} sizes="(min-width: 760px) 10vw, 24vw" alt=""/>
      <span className="mono">0{l.index}</span>
    </Link>)}
  </nav>;
}
