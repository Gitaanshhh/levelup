# tracker

A local-first habit tracker with a daily checklist, editable calendar history and per-task statistics. Daily, weekly and monthly schedules use the local calendar. The Android app adds a scrollable home-screen widget.

## Use and share

Open [tracker.html](tracker.html) in a desktop browser for the self-contained edition. Each installation stores its own records. Use **Settings → Advanced options → Export backup** to carry your history to another installation.

For GitHub Pages, choose **Settings → Pages → Source → GitHub Actions** in the repository. Run **Publish tracker** once from Actions if Pages was enabled after the initial push. Subsequent pushes to main publish the contents of `web/`. Share the URL shown by the successful deployment. On a phone, open that URL once, wait for **Offline ready**, then use the browser's home-screen installation action.

## Develop

Use Node.js 22 or later. From the repository root:

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked development and Android dependencies |
| `npm start` | Serve the web app at http://localhost:8080 |
| `npm test` | Check date rules, backup validation and atomic storage updates |
| `npm run standalone` | Rebuild tracker.html after changing web source |
| `npm run sync` | Copy the web app and update the Android project links |

For Android, run the sync command, then open `native/android/` in Android Studio with JDK 21 and SDK 35. Install the app and add its widget from the launcher. To run the device tests, use the Gradle wrapper in that directory with `:app:connectedDebugAndroidTest` and an emulator or attached device.

The [design notes](docs/design.md) explain how the pieces fit. The [original build plan](docs/build-plan.md) includes the future iOS widget. Outstanding work is in [TODO.md](TODO.md).
