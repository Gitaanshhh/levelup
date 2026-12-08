import {
  localDate,
  addDays,
  formatDate,
  validDate,
  effectiveStart,
  period,
  isDue,
  groups,
  range,
  countIn,
  validate
} from './tracking.js';
import { read, slice, saveTask, saveSettings, restore } from './storage.js';
import { esc, icon, btn, ibtn, field, options, heading, panel, form } from './ui.js';

const $ = (s) => document.querySelector(s);
const tabs = ['Today', 'Calendar', 'Stats', 'Settings'];
let state,
  today = localDate(),
  day = today,
  statsTask,
  unit = 'Week',
  anchor = today;
let menu = false,
  undo,
  toastTimer,
  midnight,
  revision = 0;
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('daymark') : null;
const theme = matchMedia('(prefers-color-scheme: dark)');
const entriesFor = (id) => slice(state, id).entries;
const currentPage = () => location.hash.slice(1).toLowerCase() || 'today';
const dataId = (id) => `data-id="${esc(id)}"`;
const textInput = (name, value, extra = '') =>
  `<input name="${name}" value="${esc(value)}" ${extra}>`;
const picker = (name, values, value) => `<select name="${name}">${options(values, value)}</select>`;
const byName = (tasks) => [...tasks].sort((a, b) => a.name.localeCompare(b.name));
const dateLabel = (d) =>
  formatDate(d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const row = (content) => '<div class="row">' + content + '</div>';
const note = (content) => '<p class="hint body-pad">' + content + '</p>';
const pager = (title, prev, next) =>
  `<div class="pager range">${ibtn(prev, 'left', 'Previous')}<h2>${esc(title)}</h2>${ibtn(next, 'right', 'Next')}</div>`;
function toast(message, action, label) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  if (action) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => run(action);
    $('#toast').append(button);
  }
  toastTimer = setTimeout(() => $('#toast').replaceChildren(), action ? 9000 : 4500);
}
async function run(action) {
  try {
    await action();
  } catch (error) {
    try {
      await refresh();
    } catch {
      if (!state)
        $('#view').innerHTML =
          heading('Local storage', 'Unable to open tracker') + btn('retry', 'Retry');
    }
    toast(error.message || 'Could not save. Please retry.');
  }
}
function renderToday() {
  const due = byName(state.tasks.filter((t) => isDue(t, entriesFor(t.id), today)));
  const tools =
    btn('add', icon('plus') + 'Add task', 'primary') +
    `<div class="menu-wrap">${btn('menu', icon('more'), 'icon-btn', `aria-label="More options" aria-expanded="${menu}"`)}${menu ? `<div class="menu">${btn('completed', 'Completed tasks', '')}${btn('manage', 'Manage tasks', '')}</div>` : ''}</div>`;
  const list = due
    .map((t) =>
      row(`<label><input type="checkbox" data-act="check" ${dataId(t.id)}>${esc(t.name)}</label>`)
    )
    .join('');
  const empty = `<div class="empty"><img src="./notebook.png" alt=""><h2>All caught up</h2><p>${state.tasks.length ? 'Your checklist is clear for today.' : 'Add your first task to start tracking.'}</p></div>`;
  return (
    heading(dateLabel(today), 'Today', tools) +
    panel('Your checklist', list || empty, `<span class="counter">${due.length} due</span>`)
  );
}
function renderTasks(completed) {
  const tasks = byName(state.tasks).filter(
    (t) =>
      !completed ||
      (!t.archivedAt &&
        entriesFor(t.id).some(
          (e) =>
            e.countedPeriodStart &&
            e.countedPeriodStart === period(t, today, effectiveStart(t, entriesFor(t.id)))
        ))
  );
  return (
    heading(
      'Task library',
      completed ? 'Completed tasks' : 'Manage tasks',
      completed ? '' : btn('add', icon('plus') + 'Add task', 'primary')
    ) +
    panel(
      completed ? 'Completed this period' : 'All tasks',
      tasks
        .map((t) => {
          const action = completed ? 'uncheck' : 'edit';
          return row(
            `<div><strong>${esc(t.name)}</strong><div class="sub">${esc(t.frequency)}${t.archivedAt ? ' · Archived' : ''}</div></div>${btn(action, completed ? 'Undo check' : 'Edit', 'secondary', dataId(t.id))}`
          );
        })
        .join('') ||
        note(
          completed ? 'No completed tasks in the current period.' : 'Your tasks will appear here.'
        )
    )
  );
}
function renderCalendar() {
  const [first, end] = range(day, 'Month'),
    checks = new Set(state.completions.map((e) => e.date));
  let cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    .map((d) => '<span class="weekday">' + d + '</span>')
    .join('');
  for (let d = range(first, 'Week')[0]; d < first; d = addDays(d, 1)) cells += '<span></span>';
  for (let d = first; d < end; d = addDays(d, 1)) {
    cells += btn(
      'day',
      String(Number(d.slice(-2))),
      `day ${d === day ? 'selected' : ''} ${checks.has(d) ? 'marked' : ''}`,
      `data-date="${d}" aria-label="${dateLabel(d)}${checks.has(d) ? ', saved checks' : ''}" aria-pressed="${d === day}"`
    );
  }
  const history = state.completions
    .filter((e) => e.date === day)
    .map((e) => {
      const { task, entries } = slice(state, e.taskId);
      const label = e.countedPeriodStart
        ? 'Completed'
        : day < effectiveStart(task, entries)
          ? 'Before tracking start'
          : 'History only';
      return row(
        `<div><strong>${esc(task.name)}</strong><div class="sub">${label}</div></div><div>${btn('move', 'Move', 'text-btn', dataId(task.id))}${btn('remove', 'Remove', 'text-btn', dataId(task.id))}</div>`
      );
    })
    .join('');
  return (
    heading('Completion history', 'Calendar', btn('calendar-today', 'Today')) +
    `<div class="stack"><section class="panel body-pad">${pager(formatDate(day, { month: 'long', year: 'numeric' }), 'prev-month', 'next-month')}<div class="grid">${cells}</div></section>${panel(formatDate(day), history || note('No checks recorded.'), btn('backfill', 'Add check', 'secondary', day > today ? 'disabled' : ''))}</div>`
  );
}
function renderStats() {
  const tasks = byName(state.tasks);
  if (!tasks.some((t) => t.id === statsTask)) statsTask = tasks[0]?.id;
  if (!statsTask)
    return (
      heading('Completion history', 'Stats') +
      panel(
        'Task statistics',
        note('Add a task to see its completion counts.') + row(btn('add', 'Add task', 'primary'))
      )
    );
  const { task, entries } = slice(state, statsTask),
    dates = range(anchor, unit),
    start = effectiveStart(task, entries);
  const label =
    unit === 'Week'
      ? formatDate(dates[0]) + ' – ' + formatDate(addDays(dates[1], -1))
      : formatDate(
          anchor,
          unit === 'Year' ? { year: 'numeric' } : { month: 'long', year: 'numeric' }
        );
  return (
    heading('Completion history', 'Stats') +
    `<section class="panel body-pad stack">${field(
      'Task',
      picker(
        'stats-task',
        tasks.map((t) => [t.id, t.name + (t.archivedAt ? ' · Archived' : '')]),
        task.id
      )
    )}<div class="segments">${['Week', 'Month', 'Year'].map((u) => btn('unit', u, '', `data-unit="${u}" aria-pressed="${unit === u}"`)).join('')}</div>${pager(label, 'prev-range', 'next-range')}<div>${dates[1] <= start ? '<h2>Before tracking began</h2>' : `<div class="number">${countIn(entries, dates)}</div><p>Counted completions</p>`}</div><p class="hint">Tracking from ${formatDate(start)}</p></section>`
  );
}
function renderSettings() {
  const s = state.settings;
  return (
    heading('Preferences', 'Settings') +
    `<div class="settings panel body-pad"><form id="profile"><h2>Profile</h2>${field('Username', textInput('username', s.username, 'maxlength="80"'))}${field('Display name (optional)', textInput('displayName', s.displayName, 'maxlength="100"'))}${field('Avatar initials', textInput('avatarInitials', s.avatarInitials, 'maxlength="4"'))}${field(
      'Theme',
      picker(
        'theme',
        [
          ['system', 'System'],
          ['light', 'Light'],
          ['dark', 'Dark']
        ],
        s.theme
      )
    )}<button class="primary">Save settings</button></form><details><summary>Advanced options</summary><h3>Backup</h3><p class="hint">Export your tasks, history and profile to move them to another device.</p><div class="toolbar">${btn('export', 'Export backup')}${btn('import', 'Import backup')}</div><input type="file" id="file" accept=".json,application/json" hidden></details></div>`
  );
}
function render() {
  if (!state) return;
  const page = currentPage(),
    s = state.settings;
  document.documentElement.dataset.theme =
    s.theme === 'system' ? (theme.matches ? 'dark' : 'light') : s.theme;
  $('#avatar').innerHTML = esc(s.avatarInitials) || icon('user');
  $('#tabs').innerHTML = tabs
    .map((label) => {
      const key = label.toLowerCase(),
        active = key === page || (key === 'today' && ['completed', 'tasks'].includes(page));
      return `<a href="#${key}" ${active ? 'aria-current="page"' : ''}>${icon(key)}${label}</a>`;
    })
    .join('');
  const screens = {
    calendar: renderCalendar,
    stats: renderStats,
    settings: renderSettings,
    completed: () => renderTasks(true),
    tasks: () => renderTasks(false)
  };
  $('#view').innerHTML = (Object.hasOwn(screens, page) ? screens[page] : renderToday)();
}
async function refresh() {
  const generation = ++revision;
  const next = await read();
  if (generation !== revision) return;
  state = next;
  today = localDate();
  render();
}
async function saved() {
  await refresh();
  channel?.postMessage('update');
}
async function commit(id, before, after, requestedDate) {
  const applied = await saveTask(id, before, after, requestedDate);
  await saved();
  return applied;
}
async function reconcile(before, task, entries, requested) {
  const oldGroups = before.task ? groups(before.task, before.entries) : new Map();
  const counted = new Map();
  for (const [key, list] of groups(task, entries)) {
    let winner = list[0].date;
    if (list.length > 1) {
      const prior = list.find((entry) => entry.countedPeriodStart);
      const previous = oldGroups.get(prior?.countedPeriodStart) ?? [];
      const unchanged = list.every((e) => previous.some((p) => p.date === e.date));
      if (requested && list.some((e) => e.date === requested)) {
        const ok = await form(
          'Count this check?',
          `<p>Count ${formatDate(requested)}. The other dates in this period stay in history.</p>${note(list.map((e) => formatDate(e.date)).join(' · '))}`,
          'Count check'
        );
        if (!ok) return;
        winner = requested;
      } else if (unchanged && prior) winner = prior.date;
      else {
        const result = await form(
          'Choose the counted check',
          `<p>These dates now share a period. All dates stay in the calendar.</p>` +
            list
              .map(
                (e) =>
                  `<label class="choice"><input type="radio" name="winner" value="${e.date}" required>${formatDate(e.date)}</label>`
              )
              .join(''),
          'Use selected date'
        );
        if (!result) return;
        winner = result.get('winner');
      }
    }
    counted.set(winner, key);
  }
  return {
    task,
    entries: entries
      .map((e) => {
        const row = { ...e };
        delete row.countedPeriodStart;
        if (counted.has(e.date)) row.countedPeriodStart = counted.get(e.date);
        return row;
      })
      .sort((a, b) => a.date.localeCompare(b.date))
  };
}
async function edit(id) {
  const before = slice(state, id),
    existing = before.task;
  const task = existing ?? {
    id: crypto.randomUUID(),
    name: '',
    frequency: 'daily',
    createdDate: today,
    periodMode: 'calendar',
    trackingStartOverride: null
  };
  const automatic = effectiveStart({ ...task, trackingStartOverride: null }, before.entries);
  let pinned = task.trackingStartOverride != null,
    special;
  const result = await form(
    existing ? 'Edit task' : 'Add task',
    field(
      'Task name',
      textInput(
        'name',
        task.name,
        'required maxlength="160" autofocus autocomplete="off" placeholder="e.g. Read a chapter"'
      )
    ) +
      field(
        'Frequency',
        picker(
          'frequency',
          ['daily', 'weekly', 'monthly'].map((f) => [f, f[0].toUpperCase() + f.slice(1)]),
          task.frequency
        )
      ) +
      `<details><summary>Advanced options</summary>${field('Track from', textInput('start', effectiveStart(task, before.entries), 'type="date" required'))}${btn('auto', 'Use automatic date', 'text-btn')}<div id="mode">${field(
        'Schedule',
        picker(
          'mode',
          [
            ['calendar', 'Calendar'],
            ['rolling', 'From tracking start']
          ],
          task.periodMode
        )
      )}</div></details>${existing ? `<div class="toolbar">${btn('archive', task.archivedAt ? 'Unarchive' : 'Archive')}${btn('delete', 'Delete permanently', 'text-btn danger')}</div>` : ''}`,
    'Save task',
    (el) => {
      const f = el.elements;
      f.frequency.disabled = !!existing;
      const showMode = () => (el.querySelector('#mode').hidden = f.frequency.value === 'daily');
      f.frequency.onchange = showMode;
      showMode();
      f.start.oninput = () => (pinned = true);
      el.querySelector('[data-act=auto]').onclick = () => {
        pinned = false;
        f.start.value = automatic;
      };
      for (const b of el.querySelectorAll('[data-act=archive],[data-act=delete]'))
        b.onclick = () => {
          special = b.dataset.act;
          $('#modal').close();
        };
      f.name.oninput = () =>
        f.name.setCustomValidity(f.name.value.trim() ? '' : 'Enter a task name.');
    }
  );
  if (special === 'delete') {
    if (
      await form(
        'Delete task?',
        `<p>Permanently delete <strong>${esc(task.name)}</strong> and its ${before.entries.length} saved checks?</p>`,
        'Delete permanently'
      )
    )
      await commit(id, before, { entries: [] });
  } else if (special === 'archive') {
    await commit(id, before, {
      ...before,
      task: { ...task, archivedAt: task.archivedAt ? null : new Date().toISOString() }
    });
  } else if (result) {
    const updated = {
      ...task,
      name: result.get('name').trim(),
      frequency: result.get('frequency') ?? task.frequency,
      periodMode: result.get('frequency') === 'daily' ? 'calendar' : result.get('mode'),
      trackingStartOverride: pinned ? result.get('start') : null
    };
    const after = await reconcile(before, updated, before.entries);
    if (after) {
      await commit(task.id, before, after);
      toast(existing ? 'Task updated' : 'Task added');
    }
  }
}
async function changeCheck(id, date, from = null, remove = false, allowUndo = false) {
  const before = slice(state, id),
    { task } = before;
  if (!task) throw Error('Task has changed. Please retry.');
  if (
    !remove &&
    (!validDate(date) ||
      date > localDate() ||
      (task.trackingStartOverride && date < task.trackingStartOverride))
  )
    throw Error('Choose a past or current date on or after the pinned start.');
  let entries = before.entries.filter((e) => e.date !== from);
  if (!remove) {
    if (from === date || (!from && entries.some((e) => e.date === date && e.countedPeriodStart)))
      return;
    const start = effectiveStart(task, before.entries),
      key = period(task, date, start);
    const old = entries.find((e) => key && e.countedPeriodStart === key && e.date !== date);
    if (old) {
      if (
        !(await form(
          'Move completion?',
          `<p>Move the counted check for ${esc(task.name)} from ${formatDate(old.date)} to ${formatDate(date)}?</p>`,
          'Move completion'
        ))
      )
        return;
      entries = entries.filter((e) => e.date !== old.date);
    }
    if (!entries.some((e) => e.date === date))
      entries.push({ taskId: id, date, recordedAt: new Date().toISOString() });
  }
  const after = await reconcile(before, task, entries, remove ? null : date);
  if (!after) return;
  const applied = await commit(id, before, after, !remove && !from ? date : null);
  if (!applied) return;
  if (allowUndo) {
    undo = { id, before, after };
    toast(
      'Task completed',
      async () => {
        const action = undo;
        if (!action) return;
        try {
          await commit(action.id, action.after, action.before);
          toast('Completion undone');
        } catch {
          await refresh();
          toast(
            'This task changed. Review its history.',
            () => (location.hash = 'calendar'),
            'Calendar'
          );
        }
      },
      'Undo'
    );
  } else toast(remove ? 'Check removed' : 'Check saved');
}
async function action(el) {
  const { act, id } = el.dataset;
  switch (act) {
    case 'retry':
      await refresh();
      break;
    case 'menu':
      menu = !menu;
      render();
      break;
    case 'manage':
      location.hash = 'tasks';
      break;
    case 'completed':
      location.hash = 'completed';
      break;
    case 'add':
    case 'edit':
      await edit(id);
      break;
    case 'check':
      el.checked = false;
      await changeCheck(id, localDate(), null, false, true);
      break;
    case 'uncheck': {
      const { task, entries } = slice(state, id),
        key = period(task, today, effectiveStart(task, entries));
      const e = entries.find((e) => e.countedPeriodStart === key);
      if (e) await changeCheck(id, e.date, e.date, true);
      break;
    }
    case 'calendar-today':
      day = today;
      render();
      break;
    case 'day':
      day = el.dataset.date;
      render();
      break;
    case 'prev-month':
    case 'next-month':
      day = range(day, 'Month', act === 'prev-month' ? -1 : 1)[0];
      render();
      break;
    case 'unit':
      unit = el.dataset.unit;
      render();
      break;
    case 'prev-range':
    case 'next-range':
      anchor = range(anchor, unit, act === 'prev-range' ? -1 : 1)[0];
      render();
      break;
    case 'remove':
      await changeCheck(id, day, day, true);
      break;
    case 'move': {
      const from = day;
      const result = await form(
        'Move completion',
        field('New date', textInput('date', from, `type="date" required max="${today}"`)),
        'Move completion'
      );
      if (result) await changeCheck(id, result.get('date'), from);
      break;
    }
    case 'backfill': {
      const date = day,
        tasks = byName(state.tasks).filter(
          (t) => !t.archivedAt && (!t.trackingStartOverride || t.trackingStartOverride <= date)
        );
      if (!tasks.length) {
        toast('No active tasks for this date. Add a task or adjust its tracking start.');
        break;
      }
      const result = await form(
        'Add check',
        note(formatDate(date)) +
          field(
            'Task',
            picker(
              'task',
              tasks.map((t) => [t.id, t.name])
            )
          ),
        'Save check'
      );
      if (result) await changeCheck(result.get('task'), date);
      break;
    }
    case 'export': {
      const json = JSON.stringify(await read(), null, 2);
      if (window.Capacitor?.isNativePlatform()) {
        await window.Capacitor.Plugins.HabitStore.exportBackup({ json });
        break;
      }
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tracker-' + today + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      break;
    }
    case 'import':
      $('#file').click();
      break;
  }
}
$('#view').onclick = (event) => {
  const button = event.target.closest('[data-act]');
  if (button) run(() => action(button));
};
document.addEventListener('click', (e) => {
  if (menu && !e.target.closest('.menu-wrap')) {
    menu = false;
    if (currentPage() === 'today') render();
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu) {
    menu = false;
    render();
    $('#view [data-act=menu]')?.focus();
  }
});
$('#view').onchange = (event) =>
  run(async () => {
    const el = event.target;
    if (el.name === 'stats-task') {
      statsTask = el.value;
      render();
    }
    if (el.id === 'file' && el.files[0]) {
      const before = await read(),
        file = el.files[0];
      el.value = '';
      let next;
      try {
        next = validate(JSON.parse(await file.text()));
      } catch {
        throw Error('Invalid backup. Your current data is intact.');
      }
      if (
        await form(
          'Replace local data?',
          `<p>Restore ${next.tasks.length} tasks and ${next.completions.length} checks. This replaces your current tasks, history and profile.</p>`,
          'Replace and restore'
        )
      ) {
        await restore(before, next);
        await saved();
        toast('Backup restored');
      }
    }
  });
$('#view').onsubmit = (event) => {
  event.preventDefault();
  if (event.target.id === 'profile') {
    const settings = Object.fromEntries(new FormData(event.target));
    run(async () => {
      await saveSettings(state.settings, settings);
      await saved();
      toast('Settings saved');
    });
  }
};
$('#avatar').onclick = () => (location.hash = 'settings');
window.addEventListener('hashchange', () => {
  menu = false;
  render();
  window.scrollTo(0, 0);
});
theme.addEventListener('change', render);
function resume() {
  clearTimeout(midnight);
  const now = new Date(),
    next = new Date(now);
  next.setHours(24, 0, 0, 0);
  midnight = setTimeout(resume, next - now + 50);
  run(refresh);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) resume();
});
window.addEventListener('pageshow', resume);
document.addEventListener('resume', resume);
window.addEventListener('focus', () => {
  if (!state || localDate() !== today || window.Capacitor?.isNativePlatform()) resume();
});
if (channel) channel.onmessage = () => run(refresh);
if (
  document.documentElement.hasAttribute('data-standalone') ||
  window.Capacitor?.isNativePlatform()
) {
  $('#status').textContent = 'Saved on this device';
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => ($('#status').textContent = 'Saved on this device · Offline ready'))
    .catch(() => ($('#status').textContent = 'Saved on this device · Offline setup unavailable'));
}
resume();
