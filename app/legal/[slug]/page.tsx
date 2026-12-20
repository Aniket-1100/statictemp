import { notFound } from "next/navigation";
import { Guide, guides } from "@/components/store/Guide";

export const dynamicParams = false;
const paths = Object.keys(guides).filter(path=>path.startsWith("legal/")) as (keyof typeof guides)[];
export function generateStaticParams() {
  return paths.map(path=>({slug:path.split("/")[1]}));
}
type Props = {params:Promise<{slug:string}>};
async function resolvePath({params}:Props) {
  const {slug} = await params;
  return paths.find(p=>p==="legal/"+slug) ?? notFound();
}
export async function generateMetadata(props:Props) {
  const path = await resolvePath(props);
  return {title:guides[path][0],alternates:{canonical:"/"+path+"/"}};
}
export default async function Page(props:Props) {
  return <Guide path={await resolvePath(props)}/>;
}
