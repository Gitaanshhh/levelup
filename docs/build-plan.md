# Offline Habit Tracker Build Plan

Build a mobile-first PWA for Android, iPhone, and laptop browsers. It keeps the task list, profile, calendar history, and stats on the device. Phase 2 adds native home-screen widgets.

## Phase 1 · Build the offline PWA

### 1. Settle the tracking rules

| Task schedule | One completion allowed per | Reset |
|---|---|---|
| Daily | Local calendar date | Next local midnight |
| Weekly · Calendar week (default) | Monday through Sunday | Monday at midnight |
| Weekly · From tracking start | Consecutive 7-day windows anchored to **Track from** | Every 7 calendar days at midnight |
| Monthly · Calendar month (default) | First through last date of the month | The first of the next month at midnight |
| Monthly · From tracking start | Consecutive 30-day windows anchored to **Track from** | Every 30 calendar days at midnight |

- **Tracking begins on creation.** A task created today is due today. Its automatic start is the earlier of its original local creation date and its earliest saved completion. Logging an earlier date moves the automatic start back. Removing that entry recomputes the start from the remaining entries and creation date.
- **Track from is editable under Advanced options.** Its date field displays the current automatic start by default. Saving a custom date pins the start until the user selects **Use automatic date**. An earlier history entry can move an automatic start back. To add an entry before a pinned start, first move the pinned date back or return to automatic. A future custom start keeps that task out of Today until that date.
- **Calendar and rolling schedules have different boundaries.** A task that starts Wednesday 9 December uses a Wednesday–Tuesday rolling week, so checking it off on Friday makes it next due Wednesday 16 December. A calendar-week task checked on that Friday is next due Monday 14 December. A rolling month starting 9 December covers 9 December–7 January and resets on 8 January. Fixed 30-day windows make the rolling monthly rule consistent.
- **A check records the actual calendar date.** Display the check on that date. Hide the task from Today until its current period ends. For calendar schedules, the first period can be partial. A calendar week beginning Monday still only tracks dates from Wednesday onward if Wednesday is the tracking start.
- **Keep one check per period.** If another date in the same period already has a check, show it and offer **Move completion**. Backdating in the current period also clears the task from Today. A reset keeps all saved entries.
- **Keep existing history when settings change.** Entries earlier than a later manual start remain visible on the calendar, marked **Before tracking start**, and excluded from active stats and due calculations. When a start or weekly/monthly schedule change places multiple tracked checks in one period, show the affected dates before saving. Ask which check counts for that period and retain the others in the calendar as history excluded from that period. A newly requested check must be the counted check to save that action, or the user can cancel. When a later change separates previously overlapping checks again, make those dates eligible to count.
- **Use local date arithmetic.** Save dates as `YYYY-MM-DD` and keep the original saved date when the user travels. Recompute Today on launch, on foreground resume, and at local midnight while open. Frequency stays fixed for v1. Weekly and monthly tasks can switch between calendar and rolling under Advanced options.

### 2. Build the screens

| Screen | What to build |
|---|---|
| **Today** | Show a simple title, an **Add task** action, and one list of due tasks. Each row has a checkbox and task name. A saved check removes the row and briefly shows **Undo**. If the list is empty, show **All caught up**. Put access to completed tasks and task management in the overflow menu. |
| **Calendar** | Show a month grid and month navigation. Mark dates with saved checks. Tapping a date opens a day panel with its entries and an action to add, move, or remove a check. Disable future checks. Show any entries excluded by a custom start or schedule change in the day panel. |
| **Stats** | Let the user choose a task and view completion counts for a calendar **Week**, **Month**, or **Year**. Include previous and next controls and the effective tracking start date. Counts use the actual completion date. The recurrence mode controls when the task returns to Today. |
| **Tasks** | Start the add form with **Task name** and **Frequency**. Use the calendar schedule by default. A collapsed **Advanced options** section contains **Track from**, **Use automatic date**, and the **Calendar / From tracking start** control for weekly and monthly tasks. The edit screen also offers rename, archive, and permanent deletion with confirmation. |
| **Profile & settings** | Keep username, optional display name and avatar initials, and Light (white) / Dark theme here. Use the system theme on first launch, then remember the user’s choice. Put backup export and import under **Advanced options**. |

Use four bottom tabs on phones: Today, Calendar, Stats, and Settings. Keep greetings, stats cards, frequency badges, and schedule controls off Today so the checklist stays easy to scan. Use generous tap targets, accessible checkbox labels, and visible focus in both themes.

### 3. Connect HTML and JavaScript to IndexedDB

1. Start with plain HTML, CSS, and JavaScript modules. Put page structure in `index.html`, theme tokens in `styles.css`, UI handlers in `app.js`, database operations in `storage.js`, and date, recurrence, and stats functions in `tracking.js`.
2. Open a versioned database with `indexedDB.open("habit-tracker", 1)`. Create the following stores in the upgrade handler.

   | Store | Fields and keys |
   |---|---|
   | `tasks` | Stable UUID `id`, `name`, `frequency`, original local `createdDate`, `periodMode` (calendar or rolling), nullable `trackingStartOverride`, optional `archivedAt`. |
   | `completions` | `taskId`, local `date`, `recordedAt`, optional `countedPeriodStart`. Use `[taskId, date]` as the primary key and index `date` for calendar lookup. Add a unique compound index on `[taskId, countedPeriodStart]`. Omit `countedPeriodStart` from excluded entries so IndexedDB leaves those rows out of that index. |
   | `settings` | One record with `username`, `displayName`, `avatarInitials`, and `theme`. |

3. Implement `effectiveStart(task, entries)` using the override when set. Otherwise, take the earlier of creation and the earliest saved date. For a daily date, the period key is the date. For calendar weeks or months, it is the preceding or same Monday or the first of the month. For rolling windows, take the number of calendar days since the effective start, divide by 7 or 30, round down, and add that many full windows to the anchor. Dates before the effective start have no active period. Use calendar-day arithmetic to avoid daylight-saving offsets.
4. Before adding, moving, or deleting a check or saving an advanced schedule change, recompute the effective start and the period assignments for that task. Preserve existing counted choices when their dates still map cleanly. Preview any newly competing dates and let the user resolve them. Save the edited task and its completion rows in one IndexedDB transaction. Clear affected index keys before assigning replacements so key swaps cannot fail on temporary duplicates. Revalidate the preview against current records before committing if a second tab or widget can write. An ordinary duplicate click is idempotent.
5. Update Today, Calendar, and Stats after the transaction commits. On failure, keep the previous view and show a retry message. Delete a task and its entries in the same transaction. Undo restores the pre-action state for the affected task if the records still match the saved action. If another tab changed them, reload and offer a calendar edit. For stats, count only entries assigned to a period whose actual completion date falls in the requested calendar range. Show **Before tracking began** for ranges entirely before the effective start, and zero for a tracked range with no counted checks.
6. Export a JSON file with `schemaVersion`, tasks, completions, and settings. The backup includes start overrides, period modes, and which entries count. Before a full restore, preview counts, confirm replacement, and validate dates, task IDs, and unique counted periods against the recurrence rules. Write in one transaction. Leave current data intact if validation or writing fails. Use this format to migrate to the native app.

IndexedDB reference: [Using IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB).

### 4. Make it installable and verify it offline

1. Add `manifest.webmanifest` with name, icons, relative start URL and scope, and standalone display. Supply app icons at 192 and 512 pixels.
2. Add `sw.js`. Precache local HTML, CSS, JS, icons, and any fonts during installation. Serve a cached app shell for offline navigation. Version the cache so a code update can replace old assets while leaving IndexedDB history intact. Keep all resources needed at runtime bundled with the app.
3. Test on a local HTTP server from `localhost`. For phone installation, deploy the static files to an HTTPS host such as GitHub Pages and open the link once while online. Once the cache is ready, install and launch from the home-screen icon. A shared `file://` HTML attachment cannot register the service worker. The host only delivers app files.
4. Confirm on an Android phone, iPhone Safari, and a laptop browser that airplane-mode launch, check/uncheck, backfill, stats, settings, and backup export work. Close and reopen between checks. Confirm a code update preserves saved records. Each device/browser installation has its own stored copy. Move data manually with backup export and import.

PWA references: [Making PWAs installable](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable) and [Offline and background operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation).

## Phase 2 · Add home-screen widgets

### 5. Share local data between the native app and its widget

1. Package the existing web UI in Capacitor. Keep a storage interface with operations such as `listDueTasks`, `setCompleted`, and `readStats`. The browser implementation uses IndexedDB. The packaged app calls native storage through a Capacitor plugin.
2. On Android, use a local database such as Room accessed by the app and its widget. On iPhone, use a local store accessible to the app and WidgetKit extension through an App Group. Use the same task IDs, period keys, and JSON schema. Import a backup exported from the browser to bring across existing data.
3. Use one local source of truth per native installation. A widget tap writes a completion through the same rules as the app, then requests a widget refresh. Send the task ID and expected schedule configuration, effective start, and period with the action. Recalculate the period at tap time so a stale row cannot complete the wrong day, week, or month. The native app rereads the shared data when it opens or resumes.

### 6. Build the widget for each platform

| Platform | Widget design |
|---|---|
| **Android first** | Build a resizable Kotlin widget with Jetpack Glance. Use a scrollable `LazyColumn` and checkbox actions. Each checked row disappears after the save and remains available in the app’s completed list. Display “All caught up” when the due list is empty. |
| **iPhone** | Build a WidgetKit extension. Use a fixed number of rows that fit the chosen widget size, with interactive buttons or toggles via App Intents. Add **Open Today** for the full scrollable list. Treat this as the iPhone fallback for the Android widget’s in-place scrolling. |

**Daily widget reset:** At local midnight, the widget switches to the new day’s due list. Completed daily tasks return, while completed weekly and monthly tasks stay hidden until their calendar or rolling boundary. Request an Android widget refresh near midnight and provide dated WidgetKit timeline entries on iPhone. The OS controls when it redraws the widget, so the visible list can lag at midnight. The app and widget actions use the task’s current tracking start, recurrence mode, and period whenever they run. Re-request refresh after a relevant change and after a time-zone change where the platform permits.

Widget references: [Capacitor](https://capacitorjs.com/docs), [Glance scrollable layouts](https://developer.android.com/develop/ui/compose/glance/build-ui#scrollable-layouts), [Glance updates](https://developer.android.com/develop/ui/compose/glance/glance-app-widget), [WidgetKit interactivity](https://developer.apple.com/documentation/widgetkit/adding-interactivity-to-widgets-and-live-activities), and [WidgetKit timelines](https://developer.apple.com/documentation/widgetkit/timeline).

## Acceptance checks

| Scenario | Expected result |
|---|---|
| Create a daily task and leave it unchecked | It appears immediately. Stats show zero and the local creation date as the tracking start. |
| Backfill a date earlier than creation, then remove it | The automatic start moves to the older date and returns to creation when that was the only earlier entry. |
| Open Advanced options, pin a custom date, and switch back to automatic | The field starts with the effective date. A pinned date overrides creation and past history. Earlier saved checks stay visible on the calendar and are excluded from active stats while before the pin. **Use automatic date** recomputes the start. |
| Compare calendar and rolling schedules | A Wednesday-start rolling week returns next Wednesday. A calendar week returns Monday. A 30-day rolling window starting 9 December returns on 8 January, while a calendar month returns on 1 January. |
| Move the rolling anchor so saved dates share a window | The app previews which dates compete. The selected date counts once, other dates remain in history, and cancelling leaves prior data intact. |
| Backfill a weekly task for Wednesday when it was already checked Monday | The app offers to move that check. The week total stays at one. If the dates span a month boundary, month totals reflect the actual counted date. |
| Finish tasks, undo a check, and archive a task | Completed rows leave Today until their own reset. Undo brings back a due row. Archived history stays available. |
| Open Today and Add task in both themes | Today shows one checklist with no settings panels or stats cards. The add form starts with name and frequency. Advanced options appear on request. |
| Export and import into a fresh installation | Tasks, dates, recurrence modes, start overrides, profile, and theme match. An invalid backup leaves existing data intact. |
| Check a widget row offline, including across midnight | The native app reflects the saved check. A stale action cannot complete a different period. On Android, verify a list long enough to scroll. On iPhone, the overflow action opens the full Today list. |
