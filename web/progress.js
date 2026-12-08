import { addDays, effectiveStart, period, range } from './tracking.js';

export const dailyXpCap = 50;
const baseXp = 10;
const maxBonus = 10;

export function completionReward(task, entries, date, earnedToday) {
  if (task.habitType === 'bad') return 0;
  const start = effectiveStart(task, entries);
  const counted = new Set(entries.map((entry) => entry.countedPeriodStart));
  let key = period(task, date, start);
  let streak = 0;
  while (key && streak < maxBonus / 2) {
    key = period(task, addDays(key, -1), start);
    if (!key || !counted.has(key)) break;
    streak++;
  }
  return Math.max(0, Math.min(dailyXpCap - earnedToday, baseXp + streak * 2));
}

export const sumXp = (entries) =>
  entries.reduce((total, entry) => total + (entry.xpAwarded ?? 0), 0);

export function levelProgress(totalXp) {
  let level = 1;
  let remaining = totalXp;
  let target = 100;
  while (remaining >= target) {
    remaining -= target;
    level++;
    target += 25;
  }
  return { level, remaining, target };
}

export function milestones(entries) {
  const dates = new Set(
    entries.filter((entry) => entry.countedPeriodStart).map((entry) => entry.date)
  );
  const weeks = new Map();
  for (const date of dates) {
    const monday = range(date, 'Week')[0];
    weeks.set(monday, (weeks.get(monday) ?? 0) + 1);
  }
  return [
    ['First check', 'Record a counted completion.', dates.size > 0],
    ['Seven active days', 'Record a completion on seven different dates.', dates.size >= 7],
    [
      'Full week',
      'Record a completion on all seven days of a Monday–Sunday week.',
      [...weeks.values()].includes(7)
    ]
  ];
}
