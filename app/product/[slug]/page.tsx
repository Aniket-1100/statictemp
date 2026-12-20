import { StorePage } from "@/components/store/StorePage";
import { Suspense } from "react";
import { Detail, SelectedDetail } from "@/components/store/Detail";
import { Grid } from "@/components/store/Catalog";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, getProductBySlug } from "@/data/products";

export const dynamicParams = false;

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  return { alternates: { canonical: "/product/" + slug + "/" }, description: p?.material, title: p ? p.name : "Product" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const related = PRODUCTS.filter(p=>p.id!==product.id && p.collections.some(id=>product.collections.includes(id))).slice(0,4);
  return <StorePage label={"Drop 01 / No. " + product.index}>
    <Suspense fallback={<Detail product={product} />}>
      <SelectedDetail product={product} />
    </Suspense>
    {related.length>0 && <section className="related"><h2 className="store-title">More from the drop</h2><Grid products={related}/></section>}
  </StorePage>;
}
