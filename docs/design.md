# Design and repository guide

tracker answers one question on its main screen: which tasks are due today? Checking a task records the actual local date and removes it until its next period. Calendar exposes the underlying history. Stats counts saved checks within the selected calendar range, so moving a check across a month boundary also moves its monthly total.

## Browser and offline storage

GitHub Pages serves static files over HTTPS. After the first load, the service worker can serve the interface offline. Tasks, settings and history live in the browser's IndexedDB database. The local development server only serves files. There is no application server, account service or central database. Sharing the Pages link gives someone their own empty tracker. Moving records between browsers or devices requires a JSON backup.

| Source | Responsibility |
| --- | --- |
| `web/index.html`, `styles.css`, `ui.js` | Provide the page shell, responsive themes, accessible controls and dialogs. |
| `web/app.js` | Renders the four tabs. Task edits and history changes go through `reconcile`, which previews competing checks before `commit` saves the result. Refreshes on resume and midnight keep Today current. |
| `web/tracking.js` | `effectiveStart` applies a pinned date or chooses the earliest creation/completion date. `period` maps a local date to a day, calendar week/month or anchored 7/30-day window. `isDue`, `countIn` and `validate` use those rules for the checklist, stats and backup restore. |
| `web/storage.js` | `readView` loads the data needed by each screen. Today uses the current-period index and the earliest saved entry. Calendar uses its date index. Stats and backup export use full history. `saveTask` checks the pre-edit state and atomically writes the task and history. `restore` replaces the full snapshot after validation and confirmation. A unique index enforces one counted entry per period. |
| `web/sw.js`, `updates.js`, `manifest.webmanifest`, PNG assets | Supply the offline cache, installation metadata, icons and checklist illustration. The Pages workflow versions the cache per commit. |
| `scripts/`, `tests/` | Serve the app locally and check recurrence and transaction behavior. The browser and Android wrapper share the modules under `web/`. |

Dates are stored as YYYY-MM-DD. Calendar-day calculations avoid daylight-saving shifts. A completion's optional counted period key separates visible history from active counts. This preserves a check that falls before a new tracking start or shares a newly configured period with another check. The preview and save stages are separate so another tab's edit can be detected before an overwrite.

## Native Android

`native/android/` contains a single Android Studio project. Gradle and its wrapper build the APK. The manifest registers the activity, widget receiver and file provider. Android resource files describe widget sizing, icons and themes. Capacitor bundles the same web UI into a WebView. The root Capacitor config points the sync command at this directory. Generated copies of the web files stay out of version control.

- **MainActivity.java** registers the native storage bridge when the app starts.
- **HabitStore.kt** exposes read, compare-and-replace, and backup export to the web interface. It requests a widget refresh after a save.
- **SharedStore.kt** holds the workspace in SQLite. The app and widget use this one store. The widget can call `dueRows` and `complete` with the WebView closed. A tap carries the task's expected start, schedule and period. The store recalculates them before writing, so a stale tap cannot check off a new period.
- **TodayWidget.kt** renders the Glance checklist, handles checkbox actions and requests refreshes at day and time-zone changes. Android decides when the launcher redraws it. Instrumentation tests under `app/src/androidTest/` exercise shared storage and period boundaries.

The Android application ID and database filename retain their original identifiers so an update can reopen an existing installation's data. The displayed name is **tracker**.

## iPhone

The web edition is the current iPhone path. A native widget is future work. A future `native/ios/` would contain an Xcode app target, a WidgetKit extension, and a store shared through an App Group. That directory would supply the operating-system integration needed for home-screen taps and widget timelines. The browser and native installations would still exchange records through backups.
