export const DAY_COLORS = [
  '#0D9488', // Day 1: Teal
  '#E06D44', // Day 2: Terracotta
  '#2563EB', // Day 3: Cobalt
  '#7C3AED', // Day 4: Plum
  '#D97706', // Day 5: Amber
  '#DB2777', // Day 6: Rose
  '#059669', // Day 7: Emerald
];

export function getDayColor(dayNumber) {
  const idx = Math.max(0, (Number(dayNumber) || 1) - 1) % DAY_COLORS.length;
  return DAY_COLORS[idx];
}

export function formatINR(amount) {
  const num = Math.round(Number(amount || 0));
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getDayDate(startDate, dayNumber) {
  if (!startDate) return '';
  const d = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return '';
  d.setUTCDate(d.getUTCDate() + (dayNumber - 1));
  return d.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function daysBetweenInclusive(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  const s = new Date(`${startDate}T00:00:00Z`);
  const e = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  return Math.floor((e - s) / 86400000) + 1;
}

export const ITEM_TYPE_META = {
  hotel: { label: 'Stay', badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' },
  breakfast: { label: 'Breakfast', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  lunch: { label: 'Lunch', badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30' },
  dinner: { label: 'Dinner', badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  attraction: { label: 'Visit', badge: 'bg-teal-600/20 text-teal-300 border-teal-500/30' },
  transport: { label: 'Travel', badge: 'bg-slate-700/60 text-slate-300 border-slate-600/60' },
};

export const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'EN', fullName: 'English', speechLang: 'en-IN' },
  { code: 'te', label: 'తెలుగు', fullName: 'Telugu', speechLang: 'te-IN' },
  { code: 'hi', label: 'हिन्दी', fullName: 'Hindi', speechLang: 'hi-IN' },
];
