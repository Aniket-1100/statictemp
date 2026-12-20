export const metadata = { alternates: { canonical: "/" } };
import { BrandIntro } from "@/components/intro/BrandIntro";
import { preload } from "react-dom";
import { Header } from "@/components/layout/Header";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Hero } from "@/components/hero/Hero";
import { NewIn } from "@/components/home/NewIn";
import { Collections } from "@/components/home/Collections";
import { Exposure } from "@/components/store/Exposure";
import { BrandStory } from "@/components/home/BrandStory";
import { EarlyAccess } from "@/components/home/EarlyAccess";
import { Footer } from "@/components/layout/Footer";
import { CursorLabelLoader } from "@/components/ui/CursorLabelLoader";
import { modelSizes } from "@/lib/images";
import { DEFAULT_LOOK, getLook } from "@/data/looks";

export default function HomePage() {
  // Preload the first look's model (the LCP element) as AVIF at the right size.
  const look = getLook(DEFAULT_LOOK);
  const m = look.model;
  preload(`${m.base}-720.webp`, {
    as: "image",
    type: "image/avif",
    fetchPriority: "high",
    imageSrcSet: m.widths.map((w) => `${m.base}-${w}.avif ${w}w`).join(", "),
    imageSizes: modelSizes(m.aspect, look.fit.height, look.fit.heightSm ?? look.fit.height),
  });

  return (
    <>
      <BrandIntro />
      <MotionProvider>
        <Header variant="hero" heroId="hero" />
      </MotionProvider>
      <main id="main">
        <Hero />
        <NewIn />
        <Collections />
        <BrandStory />
        <Exposure />
        <EarlyAccess />
      </main>
      <Footer />
      <CursorLabelLoader />
    </>
  );
}
