export function localDate(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()]
    .map((n, i) => String(n).padStart(i ? 2 : 4, '0'))
    .join('-');
}

// UTC stands in for calendar days so daylight-saving shifts never shorten a window.
const dayMs = 86400000;
export const instant = (date) => new Date(date + 'T00:00:00Z');
export const iso = (date) => date.toISOString().slice(0, 10);
export const addDays = (date, days) => iso(new Date(+instant(date) + days * dayMs));
export function validDate(date) {
  return (
    typeof date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(+instant(date)) &&
    iso(instant(date)) === date
  );
}
export function formatDate(date, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  return instant(date).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
}
export function effectiveStart(task, entries) {
  return (
    task.trackingStartOverride ??
    entries.reduce((start, e) => (e.date < start ? e.date : start), task.createdDate)
  );
}
export function period(task, date, start) {
  if (date < start) return null;
  if (task.frequency === 'daily') return date;
  if (task.periodMode === 'rolling') {
    const length = task.frequency === 'weekly' ? 7 : 30;
    const elapsed = (+instant(date) - +instant(start)) / dayMs;
    return addDays(start, Math.floor(elapsed / length) * length);
  }
  return task.frequency === 'weekly'
    ? addDays(date, -((instant(date).getUTCDay() + 6) % 7))
    : date.slice(0, 7) + '-01';
}
export function isDue(task, entries, date) {
  const key = period(task, date, effectiveStart(task, entries));
  return !task.archivedAt && !!key && !entries.some((e) => e.countedPeriodStart === key);
}
export function groups(task, entries) {
  const result = new Map(),
    start = effectiveStart(task, entries);
  for (const e of entries) {
    const key = period(task, e.date, start);
    if (!key) continue;
    if (!result.has(key)) result.set(key, []);
    result.get(key).push(e);
  }
  return result;
}
export function range(date, unit, offset = 0) {
  const d = instant(date);
  if (unit === 'Week') {
    const first = addDays(date, -((d.getUTCDay() + 6) % 7) + offset * 7);
    return [first, addDays(first, 7)];
  }
  d.setUTCDate(1);
  if (unit === 'Year') {
    d.setUTCMonth(0);
    d.setUTCFullYear(d.getUTCFullYear() + offset);
  } else d.setUTCMonth(d.getUTCMonth() + offset);
  const first = iso(d);
  d.setUTCMonth(d.getUTCMonth() + (unit === 'Year' ? 12 : 1));
  return [first, iso(d)];
}
export function countIn(entries, [first, end]) {
  return entries.filter((e) => e.countedPeriodStart && e.date >= first && e.date < end).length;
}
export function streakStats(task, entries, today) {
  const start = effectiveStart(task, entries);
  const archived = task.archivedAt && localDate(new Date(task.archivedAt));
  const end = archived && archived < today ? archived : today;
  const distance = (a, b) => (instant(b) - instant(a)) / dayMs;
  const tracked = Math.max(0, distance(start, end) + 1);
  const dates = new Set(
    entries
      .filter((e) => e.countedPeriodStart && e.date >= start && e.date <= end)
      .map((e) => e.date)
  );
  let days = 0;
  if (task.streakMode === 'total') {
    days = task.habitType === 'bad' ? tracked - dates.size : dates.size;
  } else if (task.habitType === 'bad') {
    const last = [...dates].reduce((latest, date) => (date > latest ? date : latest), '');
    days = last ? distance(last, end) : tracked;
  } else {
    // Today's unfinished day leaves yesterday's streak open until midnight.
    let cursor = dates.has(end) ? end : addDays(end, -1);
    while (dates.has(cursor)) {
      days++;
      cursor = addDays(cursor, -1);
    }
  }
  return { days, checked: dates.size, tracked };
}
export const formatStreak = (days) =>
  days > 7 ? `${Math.floor(days / 7)} W ${days % 7} D` : `${days} D`;

export const defaults = {
  username: '',
  displayName: '',
  avatarInitials: '',
  theme: 'system',
  progression: true
};
export const emptyState = () => ({
  schemaVersion: 2,
  tasks: [],
  completions: [],
  settings: { ...defaults }
});
export function validate(data) {
  const fail = () => {
    throw Error('Invalid backup. Check the file and try again.');
  };
  if (
    ![1, 2].includes(data?.schemaVersion) ||
    !Array.isArray(data.tasks) ||
    !Array.isArray(data.completions)
  )
    fail();
  if (data.schemaVersion === 1) {
    data = {
      ...data,
      schemaVersion: 2,
      completions: data.completions.map((entry) => {
        if (!entry || typeof entry !== 'object') return entry;
        const { rewardId, rewardDate, xpAwarded, ...legacy } = entry;
        return legacy;
      })
    };
  }
  const s = data.settings;
  if (
    !s ||
    ['username', 'displayName', 'avatarInitials'].some((k) => typeof s[k] !== 'string') ||
    !['light', 'dark', 'system'].includes(s.theme) ||
    (s.progression !== undefined && typeof s.progression !== 'boolean')
  )
    fail();
  const byTask = new Map();
  const timestamp = (v) => typeof v === 'string' && Number.isFinite(Date.parse(v));
  for (const t of data.tasks) {
    if (
      !t ||
      !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(t.id) ||
      byTask.has(t.id) ||
      typeof t.name !== 'string' ||
      !t.name.trim() ||
      (t.streakMode !== undefined && !['consecutive', 'total'].includes(t.streakMode)) ||
      (t.habitType !== undefined && !['good', 'bad'].includes(t.habitType)) ||
      !validDate(t.createdDate) ||
      (t.trackingStartOverride != null && !validDate(t.trackingStartOverride)) ||
      (t.archivedAt != null && !timestamp(t.archivedAt)) ||
      !['daily', 'weekly', 'monthly'].includes(t.frequency) ||
      !['calendar', 'rolling'].includes(t.periodMode)
    )
      fail();
    byTask.set(t.id, new Map());
  }
  const rewardIds = new Set();
  const dailyXp = new Map();
  for (const e of data.completions) {
    const entries = byTask.get(e?.taskId);
    if (
      !entries ||
      !validDate(e.date) ||
      !timestamp(e.recordedAt) ||
      entries.has(e.date) ||
      ('countedPeriodStart' in e && !validDate(e.countedPeriodStart))
    )
      fail();
    if ('xpAwarded' in e || 'rewardDate' in e || 'rewardId' in e) {
      if (
        !Number.isInteger(e.xpAwarded) ||
        e.xpAwarded < 1 ||
        e.xpAwarded > 20 ||
        typeof e.rewardId !== 'string' ||
        !e.rewardId ||
        rewardIds.has(e.rewardId) ||
        !validDate(e.rewardDate)
      )
        fail();
      rewardIds.add(e.rewardId);
      const total = (dailyXp.get(e.rewardDate) ?? 0) + e.xpAwarded;
      if (total > 50) fail();
      dailyXp.set(e.rewardDate, total);
    }
    entries.set(e.date, e);
  }
  for (const task of data.tasks) {
    const entries = [...byTask.get(task.id).values()],
      start = effectiveStart(task, entries);
    if (
      entries.some(
        (e) => e.countedPeriodStart && e.countedPeriodStart !== period(task, e.date, start)
      )
    )
      fail();
    for (const list of groups(task, entries).values()) {
      if (list.filter((e) => e.countedPeriodStart).length !== 1) fail();
    }
  }
  return data;
}
