/**
 * Spinning gradient border. Put it as the FIRST child of a `relative rounded-* p-px` box;
 * the box's content must be `relative` with its own background.
 * GPU-only: rotates a layer (transform) instead of repainting a gradient every frame.
 */
export function GlowRing() {
  return <span aria-hidden className="glow-ring" />;
}
