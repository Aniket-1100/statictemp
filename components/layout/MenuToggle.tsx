"use client";
import { forwardRef } from "react";

type Props = {
  open: boolean;
  onClick: () => void;
  controls: string;
};

/** Hamburger ↔ X. Two strokes; CSS morphs them (transform only). */
export const MenuToggle = forwardRef<HTMLButtonElement, Props>(function MenuToggle(
  { open, onClick, controls },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className="menu-toggle focus-ring"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? "Close menu" : "Open menu"}
      data-open={open || undefined}
      onClick={onClick}
    >
      <span className="menu-toggle__bar" />
      <span className="menu-toggle__bar" />
      <span className="menu-toggle__bar" />
    </button>
  );
});
