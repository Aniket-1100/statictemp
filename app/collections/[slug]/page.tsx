import { StorePage } from "@/components/store/StorePage";
import { Catalog } from "@/components/store/Catalog";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COLLECTIONS, collectionProducts, getCollectionBySlug } from "@/data/collections";

export const dynamicParams = false;

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getCollectionBySlug(slug);
  return { alternates: { canonical: "/collections/" + slug + "/" }, description: c?.copy, title: c ? c.lines.join(" ").toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase()) : "Collection" };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = getCollectionBySlug(slug);
  if (!collection) notFound();
  return <StorePage title={collection.lines.join(" ")} label={collection.code}>
    <p className="store-copy">{collection.copy}</p>
    <Catalog products={collectionProducts(collection.id)} />
  </StorePage>;
}
