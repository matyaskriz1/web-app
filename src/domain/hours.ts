import type { Day, Hours } from './types';
import { days } from './labels';

const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
export const dayOf = (d: Date): Day => days[(d.getDay() + 6) % 7];

export function isOpenAt(hours: Hours, date = new Date()): boolean {
  const now = date.getHours() * 60 + date.getMinutes();
  const today = hours[dayOf(date)];
  if (today) {
    const [o, c] = [toMin(today[0]), toMin(today[1])];
    if (c > o ? now >= o && now < c : now >= o) return true;
  }
  // přesah z včerejška přes půlnoc
  const y = new Date(date); y.setDate(y.getDate() - 1);
  const prev = hours[dayOf(y)];
  if (prev) {
    const [o, c] = [toMin(prev[0]), toMin(prev[1])];
    if (c <= o && now < c) return true;
  }
  return false;
}
export const formatDay = (h: [string, string] | null) => (h ? `${h[0]} – ${h[1]}` : 'Zavřeno');
