export const HOUR_HEIGHT = 56;

const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// Overnight shifts are cut at midnight on the day they start.
export function timelineBlock(start: string, end: string) {
  const from = toMinutes(start);
  const to = toMinutes(end) <= from ? 24 * 60 : toMinutes(end);
  return { top: (from / 60) * HOUR_HEIGHT, height: Math.max(30, ((to - from) / 60) * HOUR_HEIGHT - 2) };
}
