import test from 'node:test';
import assert from 'node:assert/strict';
import {
  streakStats,
  formatStreak,
  effectiveStart,
  period,
  addDays,
  isDue,
  range,
  countIn,
  validate,
  emptyState,
  groups
} from '../web/tracking.js';

const task = {
  id: '22064c76-31d3-494a-9292-51b867f16887',
  name: 'Practice',
  frequency: 'weekly',
  periodMode: 'rolling',
  createdDate: '2026-12-09',
  trackingStartOverride: null
};
const entry = (date, key) => ({
  taskId: task.id,
  date,
  recordedAt: '2026-12-10T12:00:00Z',
  ...(key ? { countedPeriodStart: key } : {})
});
test('automatic start follows historical entries and a pin takes priority', () => {
  const earlier = [entry('2026-11-30')];
  assert.equal(effectiveStart(task, earlier), '2026-11-30');
  assert.equal(effectiveStart(task, []), task.createdDate);
  const pinned = { ...task, trackingStartOverride: '2026-12-15' };
  assert.equal(period(pinned, '2026-12-14', effectiveStart(pinned, earlier)), null);
});
test('calendar and rolling periods resume on their local boundaries', () => {
  for (const [frequency, periodMode, key, next] of [
    ['daily', 'calendar', '2026-12-11', '2026-12-12'],
    ['weekly', 'calendar', '2026-12-07', '2026-12-14'],
    ['weekly', 'rolling', '2026-12-09', '2026-12-16'],
    ['monthly', 'calendar', '2026-12-01', '2027-01-01'],
    ['monthly', 'rolling', '2026-12-09', '2027-01-08']
  ]) {
    const t = { ...task, frequency, periodMode },
      entries = [entry('2026-12-11', key)];
    assert.equal(isDue(t, [], t.createdDate), true);
    assert.equal(isDue(t, entries, addDays(next, -1)), false);
    assert.equal(isDue(t, entries, next), true);
  }
});
test('calendar ranges count actual dates and ignore excluded checks', () => {
  const entries = [entry('2026-12-01', '2026-11-30'), entry('2026-12-02')];
  assert.equal(countIn(entries, range('2026-12-25', 'Month')), 1);
  assert.equal(countIn(entries, range('2026-11-25', 'Month')), 0);
  assert.deepEqual(range('2024-02-29', 'Year'), ['2024-01-01', '2025-01-01']);
});
test('backups require exactly one valid counted date per active period', () => {
  const data = {
    ...emptyState(),
    tasks: [task],
    completions: [entry('2026-12-10', '2026-12-09'), entry('2026-12-11')]
  };
  assert.equal(validate(data), data);
  assert.throws(() => validate({ ...data, completions: [entry('2026-12-11')] }));
  assert.throws(() =>
    validate({ ...data, completions: [...data.completions, entry('2026-12-12', '2026-12-09')] })
  );
  assert.throws(() => validate({ ...data, completions: [entry('2026-02-30')] }));
  assert.equal(groups({ ...task, frequency: 'daily' }, data.completions).size, 2);
});

test('streaks use eligible local dates, invert lapses and support per-task totals', () => {
  const daily = { ...task, frequency: 'daily', createdDate: '2026-12-01' };
  const dates = ['2026-12-02', '2026-12-04', '2026-12-05'];
  const entries = dates.map((d) => entry(d, d)).concat(entry('2026-12-06'));
  const end = '2026-12-06';
  assert.deepEqual(streakStats(daily, entries, end), { days: 2, checked: 3, tracked: 6 });
  const bad = { ...daily, habitType: 'bad' };
  assert.equal(streakStats(bad, entries, end).days, 1);
  assert.equal(streakStats(bad, entries, '2026-12-05').days, 0);
  assert.equal(streakStats({ ...bad, streakMode: 'total' }, entries, end).days, 3);
  assert.equal(streakStats({ ...daily, streakMode: 'total' }, entries, end).days, 3);
  assert.deepEqual(streakStats({ ...bad, trackingStartOverride: '2027-01-01' }, entries, end), {
    days: 0,
    checked: 0,
    tracked: 0
  });
  assert.equal(formatStreak(7), '7 D');
  assert.equal(formatStreak(14), '2 W 0 D');
});

test('XP grows by consecutive periods, respects the cap and advances levels', async () => {
  const { completionReward, levelProgress } = await import('../web/progress.js');
  const rolling = { ...task, createdDate: '2026-12-01' };
  const history = [entry('2026-12-02', '2026-12-01'), entry('2026-12-09', '2026-12-08')];
  assert.equal(completionReward(rolling, history, '2026-12-15', 0), 14);
  assert.equal(completionReward(rolling, history, '2026-12-15', 45), 5);
  assert.equal(completionReward(rolling, history, '2026-12-22', 0), 10);
  assert.equal(completionReward({ ...rolling, habitType: 'bad' }, history, '2026-12-15', 0), 0);
  assert.deepEqual(levelProgress(99), { level: 1, remaining: 99, target: 100 });
  assert.deepEqual(levelProgress(100), { level: 2, remaining: 0, target: 125 });
  assert.deepEqual(levelProgress(225), { level: 3, remaining: 0, target: 150 });
});

test('version 1 backups migrate without rewards and v2 validates the cap', () => {
  const check = {
    ...entry('2026-12-10', '2026-12-09'),
    xpAwarded: 10,
    rewardId: 'award',
    rewardDate: '2026-12-10'
  };
  const data = { ...emptyState(), tasks: [task], completions: [check] };
  const legacy = validate({ ...data, schemaVersion: 1 });
  assert.equal(legacy.schemaVersion, 2);
  assert.equal(legacy.completions[0].xpAwarded, undefined);
  assert.deepEqual(validate(data).completions, [check]);
  assert.throws(() => validate({ ...data, completions: [{ ...check, xpAwarded: 51 }] }));
});
