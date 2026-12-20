import type { ImgHTMLAttributes } from "react";
import type { ImageSource } from "@/lib/types";

type Props = {
  image: ImageSource;
  /** CSS sizes attribute, e.g. "(max-width: 767px) 80vw, 40vw" */
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  alt?: string;
} & Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "sizes" | "alt" | "className">;

const set = (img: ImageSource, ext: "webp" | "avif") =>
  img.widths.map((w) => `${img.base}-${w}.${ext} ${w}w`).join(", ");

/**
 * <picture> with build-time AVIF + WebP sizes (scripts/images.mjs).
 * Width/height come from the source aspect ratio so the browser reserves
 * space before load (no CLS).
 */
export function Picture({ image, sizes, priority, className, imgClassName, alt, ...img }: Props) {
  const largest = image.widths[image.widths.length - 1];
  const fallbackW = image.widths.find((w) => w >= 720) ?? largest;
  return (
    <picture className={className}>
      {image.avif && <source type="image/avif" srcSet={set(image, "avif")} sizes={sizes} />}
      <source type="image/webp" srcSet={set(image, "webp")} sizes={sizes} />
      <img
        src={`${image.base}-${fallbackW}.webp`}
        alt={alt ?? image.alt}
        width={largest}
        height={Math.round(largest / image.aspect)}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className={imgClassName}
        {...img}
      />
    </picture>
  );
}
