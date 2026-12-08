# Native Android database plan

## Scope

This document plans a migration of the Android app's local database from one JSON snapshot to queryable SQLite tables. It does not change the browser's IndexedDB implementation, add accounts or cloud sync, or assume XP, levels, achievements, or other gamification features.

## Current implementation

`SharedStore` opens `daymark.db` at SQLite database version 1. Its `workspace` table has one row whose `json` column contains the whole tracker state: tasks, completions, and settings. The Capacitor `HabitStore` plugin reads that JSON and replaces it after comparing the expected prior snapshot. The Android widget reads the same snapshot and recalculates due tasks itself.

This is simple and transactional for a small dataset. Its main scaling cost is that reads and writes parse or serialize the complete JSON document, even when changing one task or completion. The current public backup shape is also JSON; changing the internal database does not require changing that backup format.

## Target schema

Use ordinary SQLite tables and keep the existing database filename, `daymark.db`, so an app update can migrate existing installations in place. The following is the proposed version-2 schema; names are illustrative but should be kept consistent across DAOs, migrations, tests, and the widget.

```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  habit_type TEXT NOT NULL DEFAULT 'good'
    CHECK (habit_type IN ('good', 'bad')),
  streak_mode TEXT NOT NULL DEFAULT 'consecutive'
    CHECK (streak_mode IN ('consecutive', 'total')),
  created_date TEXT NOT NULL,
  period_mode TEXT NOT NULL DEFAULT 'calendar'
    CHECK (period_mode IN ('calendar', 'rolling')),
  tracking_start_override TEXT,
  archived_at TEXT
);

CREATE TABLE completions (
  task_id TEXT NOT NULL,
  date TEXT NOT NULL,
  recorded_at TEXT NOT NULL,
  counted_period_start TEXT,
  PRIMARY KEY (task_id, date),
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX one_counted_completion_per_period
  ON completions(task_id, counted_period_start)
  WHERE counted_period_start IS NOT NULL;

CREATE INDEX completions_by_date
  ON completions(date, task_id);

CREATE TABLE settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  username TEXT NOT NULL DEFAULT '',
  display_name TEXT NOT NULL DEFAULT '',
  avatar_initials TEXT NOT NULL DEFAULT '',
  theme TEXT NOT NULL DEFAULT 'system'
    CHECK (theme IN ('light', 'dark', 'system'))
);
```

### Data and constraint notes

- Keep calendar dates as ISO `YYYY-MM-DD` text. Keep `recorded_at` and `archived_at` as UTC ISO timestamps. Validate real dates and timestamps in Kotlin when importing or writing; a SQL shape check alone cannot reject every invalid calendar date.
- `(task_id, date)` preserves the current rule that a task has at most one completion row for a date. Its primary-key order also supports fetching one task's history by date.
- The partial unique index allows many history-only completions with `counted_period_start IS NULL`, while ensuring only one counted completion for each task and period.
- `completions_by_date` supports calendar month/range reads. Add further indexes only when a measured query needs one.
- An archived task stays in `tasks`; `archived_at` is a soft-delete marker. Permanently deleting a task removes its completions in the same transaction. Enable SQLite foreign-key enforcement in `SQLiteOpenHelper.onConfigure`.
- Keep recurrence rules in the existing tracking logic. The database enforces record identity and uniqueness; it does not decide whether a date is due or calculate a period.
- The schema intentionally has no XP, reward, or achievement fields. If gamification is chosen later, add its data through a separate, explicit schema migration.

## Migration from database version 1

Change the `SQLiteOpenHelper` database version from 1 to 2 and implement both a version-2 `onCreate` and a version-1-to-2 `onUpgrade`.

The upgrade should run as one SQLite transaction:

1. Read the existing `workspace` row and parse its JSON before discarding or altering it.
2. Validate the snapshot: required settings, task IDs and fields, completion dates, task references, duplicate task/date pairs, and the one-counted-completion-per-period rule.
3. Create the new tables and indexes.
4. Insert tasks, completions, and settings using bound parameters. Preserve IDs, dates, timestamps, archive state, tracking-start overrides, period modes, and which completion counts.
5. Check inserted row counts and foreign-key consistency. If parsing, validation, or insertion fails, throw so SQLite rolls back the migration and the old database remains usable.
6. Remove `workspace` only after successful conversion. Do not silently replace invalid old data with an empty database.

Keep the application ID and database filename unchanged. The SQLite database version is separate from the JSON backup's `schemaVersion`: if the exported JSON shape stays the same, this internal migration need not change the backup schema version.

## Storage and widget API after migration

Keep a repository layer around database access rather than letting the Capacitor plugin, UI, and widget issue unrelated SQL. A small initial API could provide:

- `readSnapshot()` and `replaceSnapshot(expected, next)` for compatibility, backup import, and restore.
- `readDueRows(date)` for the widget, using task and completion queries rather than loading and grouping the entire JSON history.
- `completeIfCurrent(taskId, expectedState, date)` to recompute the current period inside a transaction and insert only if the widget action is still valid.
- `readCompletions(firstDate, endDate)` for calendar ranges.
- Task, settings, and per-task history operations for the app.

The first migration can keep the existing snapshot-shaped plugin contract by encoding the tables as JSON on read and transactionally replacing rows on restore. That is a useful compatibility step, but it still transfers the full snapshot. To get the main performance benefit, follow it by moving normal screen reads and writes to narrow operations: Today should request due rows, Calendar should request a date range, and a task edit should update only that task and its completions. Keep whole-snapshot JSON conversion for backup and compatibility, not for every widget tap.

Every write that affects more than one table should use a transaction. The widget and app must use the same tables and repository rules. A stale widget action must be revalidated at write time, not trusted just because its displayed row was valid earlier.

## Rollout plan

1. Add schema/repository tests and create the version-2 schema for fresh installs.
2. Implement and test the version-1 snapshot migration using copies of representative databases.
3. Update native read/replace and backup code to encode/decode the new tables while preserving the existing JSON backup format.
4. Update widget due-row and completion operations to query and write the tables transactionally.
5. Update the Capacitor storage adapter to use scoped native operations for normal reads and writes.
6. Test upgrade and fresh install on an emulator and a physical device. Only ship after both retain existing history and the app/widget see the same changes.

## Tests to require

- Fresh database creation has all tables, indexes, defaults, and foreign-key behavior.
- A version-1 fixture migrates with all task, setting, completion, and counted-period values unchanged.
- Invalid or conflicting legacy data aborts migration without losing the version-1 snapshot.
- Duplicate `(task_id, date)` and duplicate counted periods are rejected; multiple null counted-period values are accepted.
- Deleting a task removes its completions atomically; archiving it does not.
- A widget completion is visible in the app, duplicate or stale widget actions do not add a second completion, and period boundaries still match the JavaScript rules.
- Backup export/import round-trips the existing JSON schema after migration.

## Decision on Room

The migration can use the existing `SQLiteOpenHelper` and parameterized SQLite statements; that avoids adding a library just to change the storage shape. Room is a reasonable later option if compile-time query checking, generated DAOs, and structured schema migrations become valuable. Room would sit on SQLite and does not change the table design or remove the need for migration and widget-sharing tests.