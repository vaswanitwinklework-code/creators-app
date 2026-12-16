export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export type Range = [start: number, end: number]; // minutes from midnight
export type Day = { enabled: boolean; ranges: Range[] };

export function formatTime(minutes: number) {
  const h = Math.floor(minutes / 60) % 24;
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function formatRange([start, end]: Range) {
  const from = formatTime(start);
  const to = formatTime(end);
  // "3:00 – 6:00 PM" when both ends share AM/PM.
  return `${from.slice(-2) === to.slice(-2) ? from.slice(0, -3) : from} – ${to}`;
}

export const isTaken = (time: number, ranges: Range[]) => ranges.some(([s, e]) => time >= s && time <= e);

export const fits = ([start, end]: Range, others: Range[]) =>
  end > start && others.every(([s, e]) => end < s || start > e);

export const sameHours = (a: Day, b: Day) =>
  a.enabled === b.enabled && JSON.stringify(a.ranges) === JSON.stringify(b.ranges);

export function copyDays(week: Day[], from: number, to: number[]): Day[] {
  return week.map((day, i) =>
    to.includes(i) ? { enabled: true, ranges: week[from].ranges.map((r) => [...r] as Range) } : day,
  );
}
