import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyState } from '../web/tracking.js';

globalThis.window = {};
const { saveTask, slice, read, restore } = await import('../web/storage.js');
const task = {
  id: '191534e6-9c12-4ae9-9c29-783ef03d0a21',
  name: 'Practice',
  frequency: 'weekly',
  periodMode: 'calendar',
  createdDate: '2026-12-01',
  trackingStartOverride: null
};
const entry = (date) => ({
  taskId: task.id,
  date,
  recordedAt: '2026-12-05T12:00:00Z',
  countedPeriodStart: '2026-11-30'
});
test('compound keys swap atomically and failed restores preserve the old snapshot', async () => {
  const before = await read();
  const seeded = { ...emptyState(), tasks: [task], completions: [entry('2026-12-02')] };
  await restore(before, seeded);
  const moved = { task, entries: [entry('2026-12-03')] };
  await saveTask(task.id, slice(seeded, task.id), moved);
  const current = await read();
  assert.deepEqual(slice(current, task.id), moved);
  await assert.rejects(
    restore(current, { ...current, completions: [entry('2026-12-02'), entry('2026-12-03')] })
  );
  assert.deepEqual(await read(), current);
  await assert.rejects(
    saveTask(task.id, slice(seeded, task.id), { entries: [] }),
    /changed elsewhere/
  );
  assert.equal(await saveTask(task.id, slice(seeded, task.id), moved, '2026-12-03'), false);
  await saveTask(task.id, moved, { entries: [] });
  assert.deepEqual(await read(), emptyState());
});

test('screen reads stay scoped and a task edit leaves unrelated checks intact', async () => {
  const { readView, readTask } = await import('../web/storage.js');
  const before = await read();
  const second = {
    ...task,
    id: '191534e6-9c12-4ae9-9c29-783ef03d0a22',
    name: 'Read',
    frequency: 'daily'
  };
  const dates = ['2026-10-03', '2026-11-09', '2026-12-02'];
  const history = dates.map((date) => ({
    ...entry(date),
    taskId: second.id,
    countedPeriodStart: date
  }));
  const seeded = {
    ...emptyState(),
    tasks: [task, second],
    completions: [entry('2026-12-03'), ...history]
  };
  await restore(before, seeded);
  const today = await readView('today', '2026-12-02', '2026-12-02');
  assert.deepEqual(slice(today, second.id).entries, [history[0], history[2]]);
  const calendar = await readView('calendar', '2026-12-02', '2026-11-01');
  assert.deepEqual(calendar.completions, [history[1]]);
  const settings = await readView('settings', '2026-12-02', '2026-12-02');
  assert.equal(settings.tasks.length, 0);
  assert.equal(settings.completions.length, 0);
  const original = await readTask(task.id);
  await saveTask(task.id, original, { ...original, task: { ...task, name: 'Renamed' } });
  assert.deepEqual((await readTask(second.id)).entries, history);
  await restore(await read(), before);
});

test('concurrent Today checks share one cap, and undo releases its award', async () => {
  const original = await read();
  const date = '2026-12-02';
  const tasks = Array.from({ length: 6 }, (_, i) => ({
    ...task,
    id: `191534e6-9c12-4ae9-9c29-783ef03d0a3${i}`,
    frequency: 'daily'
  }));
  await restore(original, { ...emptyState(), tasks });
  const attempts = tasks.map((task) => ({
    task,
    entries: [{ ...entry(date), taskId: task.id, countedPeriodStart: date }]
  }));
  await Promise.all(
    attempts.map((after) =>
      saveTask(after.task.id, { task: after.task, entries: [] }, after, date, date)
    )
  );
  const saved = await read();
  assert.equal(saved.completions.length, 6);
  assert.equal(
    saved.completions.reduce((sum, e) => sum + (e.xpAwarded ?? 0), 0),
    50
  );
  const rewarded = attempts.find((after) => after.entries[0].xpAwarded);
  const before = { task: rewarded.task, entries: [] };
  assert.equal(await saveTask(rewarded.task.id, before, rewarded, date, date), false);
  await saveTask(rewarded.task.id, rewarded, before);
  assert.equal(
    (await read()).completions.reduce((sum, e) => sum + (e.xpAwarded ?? 0), 0),
    40
  );
  await restore(await read(), original);
});
