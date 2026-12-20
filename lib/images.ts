/**
 * Rendered model width ≈ frame height × fit × aspect. Frame height per
 * breakpoint mirrors styles/tokens.css (--frame-h). Shared by the hero
 * <Picture> and the server-side preload so both pick the same candidate.
 */
export function modelSizes(aspect: number, fit: number, fitSm: number) {
  const a = aspect.toFixed(3);
  // compact layout (under 560px tall): figure is 0.8 instead of 0.9 of the frame
  const fc = ((fit * 0.8) / 0.9).toFixed(4);
  return [
    `(min-width: 640px) and (max-width: 1023px) and (max-height: 560px) calc((100vh - 72px) * ${fc} * ${a})`,
    `(min-width: 1024px) and (max-height: 560px) calc((100vh - 8px) * ${fc} * ${a})`,
    `(max-width: 767px) calc(max(400px, 100vh - 204px) * ${fitSm} * ${a})`,
    `calc(min(100vh - 96px, 900px) * ${fit} * ${a})`,
  ].join(", ");
}
