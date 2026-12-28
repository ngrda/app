export const HOUR_HEIGHT = 56;

export const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// Overnight shifts are cut at midnight on the day they start.
export function timelineBlock(start: string, end: string) {
  const from = toMinutes(start);
  const to = toMinutes(end) <= from ? 24 * 60 : toMinutes(end);
  return { top: (from / 60) * HOUR_HEIGHT, height: Math.max(30, ((to - from) / 60) * HOUR_HEIGHT - 2) };
}

export function timelineTop(minutes: number) {
  return (minutes / 60) * HOUR_HEIGHT;
}

export function formatLeadTime(hours = 0) {
  const total = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (!h) return `${m}m`;
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}
