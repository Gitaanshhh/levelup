# tracker

A local-first habit tracker with a daily checklist, editable calendar history and per-task statistics. Daily, weekly and monthly schedules use the local calendar. The Android app adds a scrollable home-screen widget.

## Use and share

Open the published GitHub Pages landing page and choose **Go to tracker**, or run the web app locally with `npm start`. The tracker PWA is published separately under `/tracker/`; the landing page is not part of its install or offline cache. Each installation stores its own records. Use **Settings → Advanced options → Export backup** to carry your history to another installation.

For GitHub Pages, choose **Settings → Pages → Source → GitHub Actions** in the repository. Run **Publish tracker** once from Actions if Pages was enabled after the initial push. Subsequent pushes to main publish the landing page at the site root and the app at `/tracker/`. Share the URL shown by the successful deployment. On a phone, open the `/tracker/` URL once while online, then use the browser's home-screen installation action.

In the installed PWA, open **Settings**, choose **Check for update**, and confirm **Restart and update**. Your habits stay in local storage. An installation from before this option existed may need one online launch followed by closing all tracker windows and reopening.

Complete due good habits to earn XP, up to 50 XP per local day. Open the level badge to see progress and milestones. Settings can hide progression. The landing page links to GitHub Releases for future Android APKs.

## Develop

Use Node.js 22 or later. From the repository root:

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked development and Android dependencies |
| `npm start` | Serve the web app at http://localhost:8080 |
| `npm test` | Check date rules, backup validation and atomic storage updates |
| `npm run sync` | Copy the web app and update the Android project links |

For Android, run the sync command, then open `native/android/` in Android Studio with JDK 21 and SDK 35. Install the native APK and open it once. In Settings, tap **Add widget**, or long-press the Android home screen and choose **Widgets → tracker → tracker Today**. A GitHub Pages installation uses browser storage. Transfer its data with backup export and import when switching to the APK. To run the device tests, use the Gradle wrapper in that directory with `:app:connectedDebugAndroidTest` and an emulator or attached device.

The [design notes](docs/design.md) explain how the pieces fit. The [original build plan](docs/build-plan.md) includes the future iOS widget. Outstanding work is in [TODO.md](TODO.md).
