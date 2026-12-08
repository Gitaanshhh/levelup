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
  streakStats,
  formatStreak,
  validate
} from './tracking.js';
import { read, readTask, readView, saveTask, saveSettings, restore } from './storage.js';
import { levelProgress, milestones, sumXp } from './progress.js';
import { installedPwa, checkForUpdate, registerWorker } from './updates.js';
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
let taskIndex = new Map(),
  entryIndex = new Map(),
  loadedKey,
  pendingRead;
const entriesFor = (id) => entryIndex.get(id) ?? [];
const loadedTask = (id) => ({ task: taskIndex.get(id), entries: entriesFor(id) });
const viewKey = () =>
  [currentPage(), localDate(), currentPage() === 'calendar' ? day.slice(0, 7) : ''].join('/');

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
function emptyChecklist() {
  return `<div class="empty"><img src="./notebook.png" alt=""><h2>All caught up</h2><p>${state.tasks.length ? 'Your checklist is clear for today.' : 'Add your first task to start tracking.'}</p></div>`;
}
function renderToday() {
  const due = byName(state.tasks.filter((t) => isDue(t, entriesFor(t.id), today)));
  const tools =
    btn('add', icon('plus') + 'Add task', 'primary') +
    `<div class="menu-wrap">${btn('menu', icon('more'), 'icon-btn', `aria-label="More options" aria-expanded="${menu}"`)}${menu ? `<div class="menu">${btn('completed', 'Completed tasks', '')}${btn('manage', 'Manage tasks', '')}</div>` : ''}</div>`;
  const list = ['daily', 'weekly', 'monthly']
    .map((frequency) => {
      const tasks = due.filter((task) => task.frequency === frequency);
      if (!tasks.length) return '';
      const title = frequency[0].toUpperCase() + frequency.slice(1) + ' tasks';
      return `<section class="due-group"><h3>${title}</h3>${tasks
        .map((t) =>
          row(
            `<label><input type="checkbox" data-act="check" ${dataId(t.id)}>${esc(t.name)}${t.habitType === 'bad' ? ' <small class="sub">Log occurrence</small>' : ''}</label>`
          )
        )
        .join('')}</section>`;
    })
    .join('');

  return (
    heading(dateLabel(today), 'Today', tools) +
    panel(
      'Your checklist',
      list || emptyChecklist(),
      `<span class="counter">${due.length} due</span>`
    )
  );
}
function renderTasks(completed) {
  const tasks = byName(state.tasks).filter((t) => {
    if (!completed) return true;
    const entries = entriesFor(t.id);
    const key = period(t, today, effectiveStart(t, entries));
    return !t.archivedAt && key && entries.some((e) => e.countedPeriodStart === key);
  });
  return (
    '<a class="back-link" href="#today">&larr; Back to Today</a>' +
    heading(
      '',
      completed ? 'Completed tasks' : 'Manage tasks',
      completed ? '' : btn('add', icon('plus') + 'Add task', 'primary')
    ) +
    panel(
      completed ? 'Completed this period' : 'All tasks',
      tasks
        .map((t) => {
          const action = completed ? 'uncheck' : 'edit';
          return row(
            `<div><strong>${esc(t.name)}</strong><div class="sub">${esc(t.frequency)} &middot; ${t.habitType === 'bad' ? 'Bad habit' : 'Good habit'}${t.archivedAt ? ' · Archived' : ''}</div></div>${btn(action, completed ? 'Undo check' : 'Edit', 'secondary', dataId(t.id))}`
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
      const { task, entries } = loadedTask(e.taskId);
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
    `<div class="stack"><section class="panel body-pad">${pager(formatDate(day, { month: 'long', year: 'numeric' }), 'prev-month', 'next-month')}<div class="grid">${cells}</div></section>${panel(formatDate(day), history || note('No checks recorded.'), btn('backfill', 'Add entry', 'secondary', day > today ? 'disabled' : ''))}</div>`
  );
}
function renderStreaks(tasks) {
  const rows = tasks
    .map((task) => {
      const { days, checked, tracked } = streakStats(task, entriesFor(task.id), today);
      return `<div class="row streak-row"><span><strong>${esc(task.name)}</strong> &ndash; ${formatStreak(days)} &#128293;${task.streakMode === 'total' ? ' <small class="sub">(total)</small>' : ''}</span><span aria-label="${checked} checks in ${tracked} tracked days">${checked}/${tracked}</span></div>`;
    })
    .join('');
  return panel(
    'Current streaks',
    rows + note('Right column: counted checks / tracked calendar days.')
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
  const { task, entries } = loadedTask(statsTask),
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
    `<div class="stack"><section class="panel body-pad stack">${field(
      'Task',
      picker(
        'stats-task',
        tasks.map((t) => [t.id, t.name + (t.archivedAt ? ' · Archived' : '')]),
        task.id
      )
    )}<div class="segments">${['Week', 'Month', 'Year'].map((u) => btn('unit', u, '', `data-unit="${u}" aria-pressed="${unit === u}"`)).join('')}</div>${pager(label, 'prev-range', 'next-range')}<div>${dates[1] <= start ? '<h2>Before tracking began</h2>' : `<div class="number">${countIn(entries, dates)}</div><p>Counted completions</p>`}</div><p class="hint">Tracking from ${formatDate(start)}</p></section>${renderStreaks(tasks)}</div>`
  );
}
function progressSummary() {
  const { level, remaining, target } = levelProgress(state.xp);
  return `<div class="level-summary"><strong>Level ${level}</strong><progress aria-label="Progress to next level" max="${target}" value="${remaining}"></progress><span>${remaining}/${target} XP</span></div>`;
}

function renderProgress() {
  if (state.settings.progression === false)
    return heading('', 'Progress') + note('Enable progression in Settings.');
  const items = milestones(state.completions)
    .map(([title, description, earned]) =>
      row(
        `<div><strong>${title}</strong><p class="sub">${description}</p></div><span>${earned ? 'Earned' : 'In progress'}</span>`
      )
    )
    .join('');
  return (
    heading('Habit rewards', 'Progress') +
    '<div class="stack">' +
    panel(
      'Your level',
      progressSummary() +
        note(`${state.xp} XP earned in total. Earn up to 50 XP per day from due habits.`)
    ) +
    panel('Milestones', items) +
    '</div>'
  );
}

function renderAvatar() {
  const avatar = $('#avatar');
  const enabled = state.settings.progression !== false;
  const content = esc(state.settings.avatarInitials) || icon('user');
  const { level, remaining, target } = levelProgress(state.xp);
  avatar.innerHTML = `<span class="avatar-ring${enabled ? ' earned' : ''}">${content}</span>${enabled ? `<span class="avatar-level">Level ${level}</span><progress class="avatar-progress" aria-hidden="true" max="${target}" value="${remaining}"></progress>` : ''}`;
  avatar.setAttribute(
    'aria-label',
    enabled ? `Level ${level}. ${remaining} of ${target} XP. Open progress` : 'Profile and settings'
  );
}
function renderSettings() {
  const s = state.settings;
  return (
    heading('Preferences', 'Settings') +
    (s.progression !== false
      ? panel(
          'Progress',
          progressSummary(),
          '<a class="back-link" href="#progress">View progress</a>'
        )
      : '') +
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
    )}${field(
      'Progression',
      picker(
        'progression',
        [
          ['true', 'Show XP and levels'],
          ['false', 'Hide XP and levels']
        ],
        String(s.progression !== false)
      )
    )}<button class="primary">Save settings</button></form>${installedPwa() ? btn('update-pwa', 'Check for update') : ''}${window.Capacitor?.getPlatform() === 'android' ? `<div class="widget-setting"><h3>Home screen</h3>${btn('pin-widget', 'Add widget', 'text-btn')}</div>` : ''}<details><summary>Advanced options</summary><h3>Backup</h3><p class="hint">Export your tasks, history and profile to move them to another device.</p><div class="toolbar">${btn('export', 'Export backup')}${btn('import', 'Import backup')}</div><input type="file" id="file" accept=".json,application/json" hidden></details></div>`
  );
}
function render() {
  if (!state || loadedKey !== viewKey()) return;
  const page = currentPage(),
    s = state.settings;
  const mode = s.theme === 'system' ? (theme.matches ? 'dark' : 'light') : s.theme;
  if (document.documentElement.dataset.theme !== mode) {
    document.documentElement.dataset.theme = mode;
    const color = mode === 'dark' ? '#292b25' : '#ffffff';
    $('meta[name="theme-color"]').content = color;
    if (window.Capacitor?.getPlatform() === 'android') {
      window.Capacitor.Plugins.HabitStore.setBarTheme({ dark: mode === 'dark' }).catch(() => {});
    }
  }
  renderAvatar();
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
    progress: renderProgress,
    completed: () => renderTasks(true),
    tasks: () => renderTasks(false)
  };
  $('#view').innerHTML = (Object.hasOwn(screens, page) ? screens[page] : renderToday)();
}
function refresh(force = false) {
  const key = viewKey();
  if (!force && pendingRead?.key === key) return pendingRead.promise;
  const generation = ++revision;
  const date = localDate();
  const promise = readView(currentPage(), date, day)
    .then((next) => {
      if (generation !== revision || viewKey() !== key) return;
      state = next;
      today = date;
      taskIndex = new Map(next.tasks.map((t) => [t.id, t]));
      entryIndex = new Map();
      for (const entry of next.completions) {
        if (!entryIndex.has(entry.taskId)) entryIndex.set(entry.taskId, []);
        entryIndex.get(entry.taskId).push(entry);
      }
      loadedKey = key;
      render();
    })
    .finally(() => {
      if (generation === revision) pendingRead = null;
    });
  pendingRead = { key, promise };
  return promise;
}
async function saved() {
  channel?.postMessage('update');
  await refresh(true);
}

function patchToday(id, after) {
  const list = $('#view .panel');
  const input = list?.querySelector(`input[data-id="${CSS.escape(id)}"]`);
  if (!input || (after.task && isDue(after.task, after.entries, today))) return false;
  const group = input.closest('.due-group');
  input.closest('.row').remove();
  if (!group.querySelector('input')) group.remove();
  const count = list.querySelectorAll('input[data-act="check"]').length;
  list.querySelector('.counter').textContent = count + ' due';
  if (!count) list.insertAdjacentHTML('beforeend', emptyChecklist());
  return true;
}

async function commit(id, before, after, requestedDate, awardDate) {
  const applied = await saveTask(id, before, after, requestedDate, awardDate);
  if (applied) channel?.postMessage('update');
  if (!applied || pendingRead || loadedKey !== viewKey()) {
    await refresh(true);
    return applied;
  }
  if (after.task) taskIndex.set(id, after.task);
  else taskIndex.delete(id);
  state.tasks = [...taskIndex.values()];
  entryIndex.set(id, after.entries);
  state.xp += sumXp(after.entries) - sumXp(before.entries);
  renderAvatar();
  if (currentPage() === 'calendar') {
    const month = day.slice(0, 7);
    state.completions = state.completions
      .filter((e) => e.taskId !== id)
      .concat(after.entries.filter((e) => e.date.startsWith(month)));
  }
  if (currentPage() !== 'today' || !patchToday(id, after)) render();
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
  const before = await readTask(id),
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
      field(
        'Habit type',
        picker(
          'habitType',
          [
            ['good', 'Good habit: check when practiced'],
            ['bad', 'Bad habit: check when it happens']
          ],
          task.habitType ?? 'good'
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
      )}</div>${field(
        'Streak calculation',
        picker(
          'streakMode',
          [
            ['consecutive', 'Consecutive days'],
            ['total', 'All qualifying days since tracking began']
          ],
          task.streakMode ?? 'consecutive'
        )
      )}</details>${existing ? `<div class="toolbar">${btn('archive', task.archivedAt ? 'Unarchive' : 'Archive')}${btn('delete', 'Delete permanently', 'text-btn danger')}</div>` : ''}`,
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
      habitType: result.get('habitType'),
      streakMode: result.get('streakMode'),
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
  const before = await readTask(id),
    { task } = before;
  if (!task) throw Error('Task has changed. Please retry.');
  if (
    !remove &&
    (!validDate(date) ||
      date > localDate() ||
      (task.trackingStartOverride && date < task.trackingStartOverride))
  )
    throw Error('Choose a past or current date on or after the pinned start.');
  const moved = before.entries.find((e) => e.date === from);
  let entries = before.entries.filter((e) => e.date !== from);
  if (allowUndo && !isDue(task, before.entries, date)) {
    await refresh(true);
    return;
  }
  if (!remove) {
    if (from === date || (!from && entries.some((e) => e.date === date && e.countedPeriodStart)))
      return;
    const start = effectiveStart(task, before.entries),
      key = period(task, date, start);
    const old = entries.find((e) => key && e.countedPeriodStart === key && e.date !== date);
    let source = moved;
    if (old) {
      if (
        !(await form(
          'Move completion?',
          `<p>Move the counted check for ${esc(task.name)} from ${formatDate(old.date)} to ${formatDate(date)}?</p>`,
          'Move completion'
        ))
      )
        return;
      if (source?.xpAwarded && old.xpAwarded)
        throw Error('Both entries have XP. Remove one before moving the other.');
      if (!source || old.xpAwarded) source = old;
      entries = entries.filter((e) => e.date !== old.date);
    }
    const destination = entries.find((e) => e.date === date);
    if (source?.xpAwarded && destination?.xpAwarded)
      throw Error('Both entries have XP. Remove one before moving the other.');
    if (source?.xpAwarded && destination) {
      entries = entries.map((e) =>
        e === destination
          ? {
              ...e,
              rewardId: source.rewardId,
              rewardDate: source.rewardDate,
              xpAwarded: source.xpAwarded
            }
          : e
      );
    } else if (!destination) {
      entries.push({
        ...source,
        taskId: id,
        date,
        recordedAt: source?.recordedAt ?? new Date().toISOString()
      });
    }
  }
  const after = await reconcile(before, task, entries, remove ? null : date);
  if (!after) return;
  const previousLevel = levelProgress(state.xp).level;
  const applied = await commit(
    id,
    before,
    after,
    !remove && !from ? date : null,
    allowUndo ? date : null
  );
  if (!applied) return;
  if (allowUndo) {
    undo = { id, before, after };
    const reward = sumXp(after.entries) - sumXp(before.entries);
    const level = levelProgress(state.xp).level;
    const message =
      state.settings.progression !== false && reward > 0
        ? level > previousLevel
          ? `Level up! Level ${level} ? +${reward} XP`
          : `+${reward} XP`
        : 'Task completed';
    toast(
      message,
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
      const { task, entries } = loadedTask(id),
        key = period(task, today, effectiveStart(task, entries));
      const e = entries.find((e) => e.countedPeriodStart === key);
      if (e) await changeCheck(id, e.date, e.date, true);
      break;
    }
    case 'calendar-today':
      day = today;
      if (loadedKey === viewKey()) render();
      else await refresh();
      break;
    case 'day':
      day = el.dataset.date;
      render();
      break;
    case 'prev-month':
    case 'next-month':
      day = range(day, 'Month', act === 'prev-month' ? -1 : 1)[0];
      await refresh();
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
        'Add entry',
        note(formatDate(date)) +
          field(
            'Task',
            picker(
              'task',
              tasks.map((t) => [t.id, t.name])
            )
          ),
        'Save entry'
      );
      if (result) await changeCheck(result.get('task'), date);
      break;
    }
    case 'update-pwa':
      el.disabled = true;
      el.textContent = 'Checking for update?';
      try {
        toast(
          await checkForUpdate(() =>
            form(
              'Update tracker?',
              '<p>The update is ready. Restart tracker to use it. Save any open profile edits first.</p>',
              'Restart and update'
            )
          )
        );
      } finally {
        el.disabled = false;
        el.textContent = 'Check for update';
      }
      break;
    case 'pin-widget':
      await window.Capacitor.Plugins.HabitStore.pinWidget();
      break;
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
    settings.progression = settings.progression === 'true';
    run(async () => {
      await saveSettings(state.settings, settings);
      await saved();
      toast('Settings saved');
    });
  }
};
$('#avatar').onclick = () =>
  (location.hash = state?.settings.progression === false ? 'settings' : 'progress');
window.addEventListener('hashchange', () => {
  menu = false;
  run(refresh);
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
window.addEventListener('pageshow', (event) => {
  if (event.persisted) resume();
});
document.addEventListener('resume', resume);
window.addEventListener('focus', () => {
  if (!state || localDate() !== today || window.Capacitor?.isNativePlatform()) resume();
});
if (channel) channel.onmessage = () => run(() => refresh(true));
registerWorker().catch(() => toast('Offline setup failed. Reopen while online to retry.'));
resume();
