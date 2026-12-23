"use client";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { Product, Size } from "@/lib/types";
import { formatMoney, pad2 } from "@/lib/format";

type Props = {
  product: Product;
  onAdd: (size: Size) => void;
  onClose: () => void;
};

const CLOSE_MS = 450; // --dur-drawer
const ADDED_MS = 1200;

/**
 * Bottom sheet with the sizes (touch devices). A modal <dialog>: the browser
 * traps focus, makes the page inert, closes on Escape and returns focus to
 * the "+" button. Opening / closing slide is CSS (.size-sheet).
 */
export function SizeSheet({ product, onAdd, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const [added, setAdded] = useState<Size | null>(null);
  const titleId = useId();
  const closeTimer = useRef<number | undefined>(undefined);
  const closingRef = useRef(false);

  const close = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    closeTimer.current = window.setTimeout(() => {
      ref.current?.close();
      onClose();
    }, reduced ? 0 : CLOSE_MS);
  };

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    d.showModal();
    const onCancel = (e: Event) => {
      e.preventDefault();
      close();
    };
    d.addEventListener("cancel", onCancel);
    return () => {
      clearTimeout(closeTimer.current);
      d.removeEventListener("cancel", onCancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(close, ADDED_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [added]);

  return createPortal(
    <dialog
      ref={ref}
      className="size-sheet"
      aria-labelledby={titleId}
      data-closing={closing || undefined}
      onClick={(e) => {
        // tap on the backdrop (the dialog box itself, outside the panel)
        if (e.target === ref.current) close();
      }}
    >
      <div className="size-sheet__panel">
        <div className="size-sheet__head">
          <p className="mono size-sheet__no">N°{pad2(product.index)}</p>
          <h2 id={titleId} className="size-sheet__title">
            {product.name}
          </h2>
          <p className="mono size-sheet__price">{formatMoney(product.price)}</p>
          <button type="button" className="icon-btn focus-ring size-sheet__close" aria-label="Close" onClick={close}>
            <X aria-hidden size={20} strokeWidth={1.6} />
          </button>
        </div>
        <p className="mono size-sheet__label" id={`${titleId}-s`}>
          {added ? "ADDED" : "SELECT A SIZE"}
        </p>
        <div className="size-sheet__sizes" role="group" aria-labelledby={`${titleId}-s`}>
          {product.sizes.map((s) => (
            <button
              key={s.size}
              type="button"
              className="qsize qsize--lg mono focus-ring"
              disabled={!s.available}
              aria-pressed={added === s.size}
              aria-label={s.available ? `Add size ${s.size} to bag` : `Size ${s.size}, sold out`}
              onClick={() => {
                if (added) return;
                onAdd(s.size);
                setAdded(s.size);
              }}
            >
              {s.size}
            </button>
          ))}
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
