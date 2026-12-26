// Returns 1 for next, -1 for previous and 0 when the gesture is not a horizontal swipe.
export function swipeStep(dx: number, dy: number) {
  if (Math.abs(dx) <= 55 || Math.abs(dx) <= Math.abs(dy) * 1.5) return 0;
  return dx < 0 ? 1 : -1;
}
