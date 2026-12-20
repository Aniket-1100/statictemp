import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/config";
import { StorePage } from "./StorePage";

export const guides = {
  "account": [
    "Your space",
    "Saved on this device",
    "Your bag and wishlist stay in this browser. Clearing site data removes them. Sign-in and syncing across devices are unavailable.",
    "wishlist",
    "Open wishlist",
    "bag",
    "View bag"
  ],
  "contact": [
    "Contact",
    "Studio enquiries",
    "For questions about fit, include the piece name and the size you wear. For availability, include the colour and size.",
    "help/faq",
    "Read FAQ",
    "help/size-guide",
    "Check fit"
  ],
  "stockists": [
    "Stockists",
    "Where to find STATIC",
    "There are no confirmed retail locations listed for Drop 01. Browse the collection online and save the pieces you want to try.",
    "collections",
    "Browse collections",
    "contact",
    "Contact"
  ],
  "help/shipping-returns": [
    "Shipping & returns",
    "Before you buy",
    "Online orders are closed. Delivery regions, rates and return windows have yet to be confirmed. Saving a piece in your bag does not reserve stock or create an order.",
    "contact",
    "Contact",
    "bag",
    "Review bag"
  ],
  "help/size-guide": [
    "Size guide",
    "Start with a piece you own",
    "Lay a favourite tee or jacket flat. Measure across the chest from seam to seam and from the shoulder to the hem. For denim, measure the waistband flat and the inside leg from crotch to cuff. Use these measurements when asking about fit. OS means one size. Crossed-out sizes are unavailable.",
    "contact",
    "Ask about fit",
    "shop",
    "Shop pieces"
  ],
  "help/faq": [
    "FAQ",
    "Can I place an order?",
    "Checkout is closed. Download your bag to keep a list of sizes and colours.\n\nWhere are my saved pieces?\nOpen your wishlist in the browser you used to save them.\n\nHow do I find my size?\nChoose a size in the shop filters to see pieces listed in that size.",
    "wishlist",
    "Wishlist",
    "help/size-guide",
    "Size guide"
  ],
  "legal/privacy": [
    "Privacy",
    "Browser storage",
    "This preview stores bag items and wishlist IDs in local storage. A session flag remembers whether the intro played. Clear this site's browser data to remove those records. When early access is open, submitting the form sends your email address, consent and drop name to the signup service.",
    "account",
    "Your space",
    "contact",
    "Contact"
  ],
  "legal/terms": [
    "Terms of use",
    "Catalogue preview",
    "Product photos, prices and size availability are illustrative. Prices appear in INR. Adding products to the bag or downloading a list creates no order, payment or reservation.",
    "help/shipping-returns",
    "Shipping & returns",
    "legal/privacy",
    "Privacy"
  ]
} as const;

export function Guide({path}: {path:keyof typeof guides}) {
  const [title,heading,copy,first,a,second,b] = guides[path];
  return <StorePage title={title} label="STATIC / Studio">
    <section className="guide">
      <h2>{heading}</h2>
      <div>
        <p>{copy}</p>
        {path==="contact" && (CONTACT_EMAIL ? <a className="store-action" href={"mailto:"+CONTACT_EMAIL}>{CONTACT_EMAIL} ↗</a> : <p>Direct enquiries are closed. Visit the fit guide or FAQ below.</p>)}
        <nav><Link href={"/"+first+"/"}>{a} ↗</Link><Link href={"/"+second+"/"}>{b} ↗</Link></nav>
      </div>
    </section>
  </StorePage>;
}
