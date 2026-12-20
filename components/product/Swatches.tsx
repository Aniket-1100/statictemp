"use client";
import type { ProductColour } from "@/lib/types";

type Props = {
  colours: ProductColour[];
  value: number;
  onChange: (i: number) => void;
  /** Warm the next colour's images before the click (hover / focus) */
  onPreview?: (i: number) => void;
  productName: string;
};

/** 12px colour squares; the selected one is outlined. */
export function Swatches({ colours, value, onChange, onPreview, productName }: Props) {
  // One colour: no swatch row, just the colour name for screen readers
  if (colours.length < 2) {
    return <p className="sr-only">Colour: {colours[0].name}</p>;
  }
  return (
    <div className="swatches" role="group" aria-label={`${productName} colours`}>
      {colours.map((c, i) => (
        <button
          key={c.name}
          type="button"
          className="swatch-btn focus-ring"
          aria-pressed={i === value}
          aria-label={c.name}
          title={c.name}
          onClick={() => onChange(i)}
          onPointerEnter={() => onPreview?.(i)}
          onFocus={() => onPreview?.(i)}
        >
          <span className="swatch" style={{ "--sw": c.hex } as React.CSSProperties} />
        </button>
      ))}
    </div>
  );
}
