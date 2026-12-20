import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  /** Extra accessible context, e.g. the product name */
  srSuffix?: string;
  /** Back link: arrow before the text, pointing left */
  back?: boolean;
};

/**
 * Text link with an arrow: the underline draws in from the left and the
 * arrow nudges 4px on hover / focus (styles: .arrow-link).
 */
export function ArrowLink({ href, children, className, srSuffix, back }: Props) {
  return (
    <Link href={href} prefetch={false} className={`arrow-link mono focus-ring${back ? " arrow-link--back" : ""} ${className ?? ""}`}>
      {back && (
        <span className="arrow-link__arrow" aria-hidden="true">
          ←
        </span>
      )}
      <span className="arrow-link__text">
        {children}
        {srSuffix && <span className="sr-only"> {srSuffix}</span>}
      </span>
      {!back && (
        <span className="arrow-link__arrow" aria-hidden="true">
          →
        </span>
      )}
    </Link>
  );
}
