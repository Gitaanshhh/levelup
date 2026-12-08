# Gamification plan

## Goal

Add a lightweight progression layer that makes consistent habits feel rewarding without turning the tracker into a game that punishes missed days. Keep it offline-first, private, quick to open, and usable without an account.

Use an original visual identity and wording. Progression, levels, quests, and ranks are broad game mechanics; do not copy any existing series' characters, names, story, artwork, interface, or distinctive terminology.

## Design principles

- Completing a real, due task is the main source of progress.
- A missed day never removes earned XP or resets a user's level.
- Backfills, imports, edits, and duplicate taps do not create new rewards.
- Gamification is optional and can be hidden without affecting task tracking.
- All progress works offline and stays in the installation's existing local store.
- Avoid leaderboards, paid boosts, loot boxes, and anti-cheat work: this is a personal tracker, not a competitive service.

## Phase 1: Progression MVP

### XP and levels

- Award **10 XP** for a new due good-habit completion from Today or the Android widget. Add **2 XP** for each immediately preceding completed recurrence period, up to five periods. Cap earned XP at **50 per local calendar day**, including partial awards at the cap. Bad-habit checks record occurrences and earn zero XP.
- Award it only for a newly created completion, not when moving a date, resolving a schedule conflict, importing a backup, or restoring history.
- Store the reward with the completion so retries cannot award it twice. Undo removes that completion and its reward; archiving a task keeps its history and rewards. Permanent task deletion removes that task's completion history and associated rewards.
- Compute total XP from saved reward values; do not maintain a second, independently editable XP total.
- Derive the current level from total XP. Start with a simple curve such as `XP for next level = 100 + 25 × (current level - 1)`. Keep the curve in one documented rule and cover its boundaries with tests.
- Give a small visual celebration on level-up. Do not block the checklist with a full-screen animation.

The same reward formula applies across frequencies. Weekly and monthly streak bonuses use consecutive scheduled periods. Moving an entry keeps its original award date, so it continues to count toward the same daily cap. Deleting or undoing a rewarded entry releases its XP. Hiding progression hides the display while XP continues to accrue.

### Interface

1. Add a compact level and progress indicator to Today and Settings.
2. Add a Progress screen or section showing total XP, current level, next-level progress, and a short list of milestones.
3. Keep the existing Today checklist as the primary action. Do not require users to navigate to a game screen to complete a task.
4. Use CSS transitions and existing visual assets. Respect reduced-motion preferences and provide a non-animated level-up message.
5. Add an enable/disable setting. Turning it off hides progression UI; it should not delete task history.

### Milestones

Start with a few transparent milestones, for example:

- First counted completion.
- Seven distinct days with a counted completion.
- First completed week.
- A personal best streak.

Show how each milestone is earned. Avoid awarding multiple milestones for the same event unless each milestone has its own clearly defined condition.

## Phase 2: Optional challenges

After the MVP is useful, consider optional weekly challenges derived from existing tasks, such as completing a selected task on three due periods. Challenges should:

- Use the existing recurrence rules and local dates.
- Never create a requirement to check in on a non-due day.
- Be dismissible and not reduce XP when missed.
- Be calculated locally and refreshed when the app resumes.

Do not add generated story text, a game engine, remote content, or a complex inventory system until user testing shows that the simpler progression is insufficient.

## Data and migration

The web app stores task and completion records in IndexedDB; the Android app and widget share the native SQLite-backed store. Keep one logical reward rule across both.

Suggested completion additions:

```json
{
  "rewardId": "stable-id-for-this-award",
  "rewardDate": "2026-12-08",
  "xpAwarded": 10
}
```

- Only newly completed, due tasks receive these fields. Older records and imported history without reward fields count as zero XP.
- Preserve the reward fields when moving an already-rewarded completion. Do not generate a second award for that move.
- Include reward fields in JSON backup export and restore validation.
- Update the browser database version and add an explicit migration. Update the backup schema version and migrate existing version-1 backups by leaving old completions unrewarded.
- Update Android's JSON validation and ensure both the app and widget write the same reward fields. Keep an Android test that checks widget rewards and duplicate actions.
- Decide and test the behavior of undo, permanent deletion, task archival, schedule changes, and importing older backups before release.

Because the web rules are JavaScript and the widget is Kotlin, write the reward rules once as a short specification and add parity tests. The widget must not independently invent a different XP amount or award condition.

## Performance and scope

- Keep the feature in the existing HTML/CSS/JavaScript app. No React migration is required for XP or levels.
- Avoid adding a game framework, large image packs, custom fonts, or continuous animation. A level calculation and a small reward field per completion have negligible runtime and storage cost.
- Render the progress view only when opened. Continue using the existing scoped storage reads where possible.
- Measure first-load time, offline startup, and Android widget refresh before adding more assets or background work.

## Acceptance checks

- Completing a due task in the web app and Android widget grants exactly one reward.
- A duplicate tap, retry, backfill, move, import, or restore does not grant a new reward.
- Undo removes the reward with its completion; archiving preserves it; permanent deletion follows the documented deletion policy.
- A version-1 backup imports without inventing XP, and a version-2 backup round-trips the reward data.
- Levels and progress match between the web app, Android app, and widget after restart and offline use.
- Disabling the feature leaves task creation, checklists, calendar, stats, and backup behavior intact.
- Reduced-motion settings are respected, and the checklist remains usable without the Progress screen.
