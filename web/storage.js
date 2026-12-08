import { emptyState, effectiveStart, period, range } from './tracking.js';

function nativeStore() {
  if (!window.Capacitor?.isNativePlatform()) return null;
  const plugin = window.Capacitor.Plugins.HabitStore;
  if (!plugin) throw Error('Native storage is unavailable. Reopen tracker and retry.');
  return plugin;
}
let connection;
function database() {
  return (connection ??= new Promise((resolve, reject) => {
    const req = indexedDB.open('habit-tracker', 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('tasks', { keyPath: 'id' });
      const entries = req.result.createObjectStore('completions', { keyPath: ['taskId', 'date'] });
      entries.createIndex('date', 'date');
      entries.createIndex('countedPeriod', ['taskId', 'countedPeriodStart'], { unique: true });
      req.result.createObjectStore('settings');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      connection = null;
      reject(req.error);
    };
  }));
}
const names = ['tasks', 'completions', 'settings'];
const taskRange = (id) => IDBKeyRange.bound([id], [id, []]);
function transaction(db, change, stores = names, taskId) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, change ? 'readwrite' : 'readonly');
    const state = emptyState();
    let error,
      pending = stores.length;
    for (const name of stores) {
      const store = tx.objectStore(name);
      let req;
      if (name === 'settings') req = store.get('profile');
      else if (taskId && name === 'tasks') req = store.get(taskId);
      else req = store.getAll(taskId ? taskRange(taskId) : undefined);
      req.onsuccess = () => {
        if (taskId && name === 'tasks') state.tasks = req.result ? [req.result] : [];
        else state[name] = req.result ?? state[name];
        if (--pending || !change) return;
        try {
          const next = change(state);
          for (const key of stores) {
            if (same(state[key], next[key])) continue;
            const target = tx.objectStore(key);
            if (key === 'settings') target.put(next.settings, 'profile');
            else {
              const rowKey = (r) => r.id ?? [r.taskId, r.date];
              const previous = new Map(state[key].map((r) => [JSON.stringify(rowKey(r)), r]));
              const rows = new Map(next[key].map((r) => [JSON.stringify(rowKey(r)), r]));
              // Release all old unique period keys before inserting their replacements.
              for (const [id, r] of previous) if (!same(r, rows.get(id))) target.delete(rowKey(r));
              for (const [id, r] of rows) if (!same(r, previous.get(id))) target.put(r);
            }
          }
        } catch (e) {
          error = e;
          tx.abort();
        }
      };
    }
    tx.oncomplete = () => resolve(state);
    tx.onabort = () => reject(error ?? tx.error ?? Error('Save failed. Please retry.'));
  });
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonical(value[k])])
    );
  return value;
}
export const same = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));
export function slice(state, id) {
  return {
    task: state.tasks.find((t) => t.id === id),
    entries: state.completions
      .filter((e) => e.taskId === id)
      .sort((a, b) => a.date.localeCompare(b.date))
  };
}
export const stale = 'Data changed elsewhere. Review the calendar and retry.';
export async function read() {
  const native = nativeStore();
  if (native) return JSON.parse((await native.read()).json);
  return transaction(await database());
}
function result(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readTask(id) {
  if (!id) return { task: undefined, entries: [] };
  if (nativeStore()) return slice(await read(), id);
  const state = await transaction(await database(), null, ['tasks', 'completions'], id);
  return { task: state.tasks[0], entries: state.completions };
}

export async function readView(page, today, day) {
  if (nativeStore() || page === 'stats') return read();
  const db = await database();
  if (page === 'settings') return transaction(db, null, ['settings']);
  if (page === 'tasks') return transaction(db, null, ['tasks', 'settings']);
  const tx = db.transaction(names);
  const store = tx.objectStore('completions');
  const settings = result(tx.objectStore('settings').get('profile'));
  const tasks = result(tx.objectStore('tasks').getAll());
  let entries;
  if (page === 'calendar') {
    const [first, end] = range(day, 'Month');
    entries = result(store.index('date').getAll(IDBKeyRange.bound(first, end, false, true)));
  } else {
    // Today needs only the automatic anchor and the check occupying the current period.
    entries = tasks.then(async (list) => {
      const records = await Promise.all(
        list
          .filter((t) => !t.archivedAt)
          .map(async (task) => {
            const first = task.trackingStartOverride
              ? null
              : await result(store.get(taskRange(task.id)));
            const found = first ? [first] : [];
            const key = period(task, today, effectiveStart(task, found));
            if (key && first?.countedPeriodStart !== key) {
              const counted = await result(store.index('countedPeriod').get([task.id, key]));
              if (counted) found.push(counted);
            }
            return found;
          })
      );
      return records.flat();
    });
  }
  const [profile, list, completions] = await Promise.all([settings, tasks, entries]);
  const state = emptyState();
  return { ...state, settings: profile ?? state.settings, tasks: list, completions };
}
async function update(change, stores, taskId) {
  const native = nativeStore();
  if (!native) return transaction(await database(), change, stores, taskId);
  const { json } = await native.read();
  await native.replace({ expected: json, json: JSON.stringify(change(JSON.parse(json))) });
}
export async function saveTask(id, before, after, requestedDate) {
  let applied = true;
  await update(
    (state) => {
      const current = slice(state, id);
      if (!same(current, before)) {
        if (
          requestedDate &&
          same(current.task, before.task) &&
          current.entries.some((e) => e.date === requestedDate && e.countedPeriodStart)
        ) {
          applied = false;
          return state;
        }
        throw Error(stale);
      }
      return {
        ...state,
        tasks: [...state.tasks.filter((t) => t.id !== id), ...(after.task ? [after.task] : [])],
        completions: [...state.completions.filter((e) => e.taskId !== id), ...after.entries]
      };
    },
    ['tasks', 'completions'],
    id
  );
  return applied;
}
export function saveSettings(before, settings) {
  return update(
    (state) => {
      if (!same(before, state.settings)) throw Error(stale);
      return { ...state, settings };
    },
    ['settings']
  );
}
export function restore(before, next) {
  return update((state) => {
    if (!same(state, before)) throw Error(stale);
    return next;
  });
}
