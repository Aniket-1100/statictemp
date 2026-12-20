"use client";
import { useRef } from "react";
import type { Look, LookId } from "@/lib/types";
import { Picture } from "@/components/ui/Picture";
import { pad2 } from "@/lib/format";

type Props = {
  looks: Look[];
  active: LookId;
  onSelect: (id: LookId) => void;
};

/**
 * Four square thumbnails, each on its own look colour. Toggle buttons
 * (aria-pressed) in a group with roving focus: arrow keys move focus,
 * Enter/Space selects. The active one grows and carries a mono label.
 */
export function LookSwitcher({ looks, active, onSelect }: Props) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const dir =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    let next = -1;
    if (dir) next = (i + dir + looks.length) % looks.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = looks.length - 1;
    if (next < 0) return;
    e.preventDefault();
    refs.current[next]?.focus();
  };

  return (
    <div className="switcher" role="group" aria-label="Choose a look" data-reveal-group="shop">
      {looks.map((look, i) => {
        const isActive = look.id === active;
        return (
          <div key={look.id} className="switcher__cell" data-active={isActive || undefined} data-shop-item>
            <span className="switcher__label mono" aria-hidden={!isActive}>
              {look.name}
            </span>
            <button
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              className="switcher__thumb focus-ring"
              style={{ backgroundColor: look.colours.frame }}
              aria-pressed={isActive}
              aria-label={`Look ${pad2(look.index)}: ${look.name}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onSelect(look.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
            >
              <Picture image={look.thumb} alt="" sizes="72px" imgClassName="switcher__img" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
