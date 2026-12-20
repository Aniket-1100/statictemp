/**
 * Vertical text swap: the label slides up to reveal a duplicate (or an
 * alternate label). Pure CSS, triggered by hover/focus on the nearest
 * `.swap-host` ancestor. The duplicate is aria-hidden.
 */
export function SwapLabel({ children, alt }: { children: React.ReactNode; alt?: React.ReactNode }) {
  return (
    <span className="swap">
      <span className="swap__a">{children}</span>
      <span className="swap__b" aria-hidden="true">
        {alt ?? children}
      </span>
    </span>
  );
}
