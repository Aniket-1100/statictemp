import { ContactStrip } from "./ContactStrip";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MotionProvider } from "@/components/motion/MotionProvider";

export function StorePage({title, label="Drop 01 / Signal Lost", children}: {
  title?: string; label?: string; children: React.ReactNode;
}) {
  return <MotionProvider>
    <Header variant="solid" />
    <main id="main" className="store">
      <div className="store-meta mono">
        <Link href="/shop/">Shop ↗</Link>
        <span>{label}</span>
      </div>
      {title && <div className="store-head"><h1 className="store-title">{title}</h1><ContactStrip /></div>}
      {children}
    </main>
    <Footer />
  </MotionProvider>;
}
