# Level Up – Habit & Quest Tracker App

## Overview

**Level Up** is a mobile productivity and habit tracking application inspired by the *Solo Leveling* universe. It helps users stay accountable by managing **daily, weekly, and monthly goals**, while tracking both **positive habits to build** and **negative habits to break**. Gamified elements like XP, streaks, and leveling create a motivating environment for self-growth.

This project is developed as part of a Software Engineering Lab course by a team of three students with a computer science background and prior experience in web development, Python, and databases. It is designed to be built using **Flutter**.

---

## Features to be implemented

- Daily / Weekly / Monthly tasks and goals along with quest (long/short term plan) management
- Habit tracking (gain or lose habits)
- Option to add punishments for missing tasks/not following habits
- XP system and leveling
- Leaderboard and friendly challenges
- Streak tracking with visual feedback
- Progress analytics (adv charts) (charts_flutter, fl_chart, or syncfusion_flutter_charts)
- Optional offline-first support
- Notifications / reminders for habits and tasks (flutter_local_notifications)

## Optional Features

- User authentication (Google or email/password)
- Light and Dark mode -> Solo leveling and other themes (If possible)
- Widgets (using glance and/or home_widget)
- Insane Customizability -> Icons, Layout, Color, Font etc
- Ai based plan building
- Mood tracking with emoji sliders
- AI journaling summary at end of day

---

## Tech Stack

| Area                  | Option 1 (Primary)     | Option 2 (Alternate)        |
|-----------------------|------------------------|-----------------------------|
| Mobile Framework      | Flutter (Dart)         | Kotlin (Android Native)     |
| Backend / Sync        | Firebase (Firestore)   | FastAPI + SQLite/Room       |
| Auth                  | Firebase Auth          | Google Sign-In + Local DB   |
| Local Storage         | Hive / shared_preferences | Room Database           |
| Notifications         | Firebase Messaging     | AlarmManager / WorkManager  |
| Version Control       | Git + GitHub           | Git + GitHub                |
| Project Management    | GitHub Projects / Notion | GitHub Projects / Trello |

All tools and services used are free and open-source for student projects.

---

## Abstract

> "Level Up" is a mobile application that gamifies productivity and personal growth. Users can define and track their goals as quests, maintain habits over time, and monitor their progress with visual feedback. A leveling system and XP rewards reinforce daily discipline and progress. Built with Flutter or Kotlin and supported by Firebase or local storage, the app is optimized for simplicity, offline capability, and engagement.

---

## Project Timeline

| Week | Milestone |
|------|-----------|
| 1–2  | Learn Flutter/Kotlin, finalize tech stack, repo setup |
| 3–4  | Implement login, navigation, screen skeletons |
| 5–6  | Build daily/weekly/monthly task and habit modules |
| 7–8  | Add XP system, gamification, and notifications |
| 9    | Testing, bug fixes, final adjustments |
| 10   | Documentation, report writing, video demo preparation |

---

## Team Roles

| Member         | Responsibilities                                         |
|----------------|----------------------------------------------------------|
| Gitaansh       | habit tracker, backend integration, quest system             |
| Phiroz       | UI/UX design, Themes, streak logic, Rewards                |
| Dhruv       | XP system, stats, notifications, Privacy & Security                 |
| All Members    | Weekly commits, project planning, testing, documentation |

---

## Folder Structure (Flutter Example)

```

level-up/
├── lib/
│   ├── main.dart
│   ├── screens/
│   │   ├── login.dart
│   │   ├── dashboard.dart
│   │   ├── quests.dart
│   │   └── habits.dart
│   ├── models/
│   │   ├── habit.dart
│   │   └── task.dart
│   ├── services/
│   │   ├── auth\_service.dart
│   │   ├── db\_service.dart
│   │   └── notification\_service.dart
│   └── utils/
│       ├── constants.dart
│       └── helpers.dart
├── pubspec.yaml
├── README.md
└── .gitignore

```

---

## Getting Started

### Prerequisites

- **Flutter Setup**
  - Flutter SDK [https://docs.flutter.dev/get-started/install/windows/mobile]
  - Android Studio or VS Code (with Flutter plugin) (Use the VSc extension)
  - Firebase project with Firestore and Auth enabled

### Setup Instructions (Flutter)

```bash
git clone https://github.com/<your-org>/level-up.git
cd level-up
flutter pub get
flutter run
````

For Firebase:

1. Create a Firebase project.
2. Download the `google-services.json` file.
3. Place it in `android/app/`.

---

## Future Scope

* Social features (leaderboards, friend challenges)
* Achievement system and unlockables
* AI-based habit suggestions
* Cloud backup and sync across devices
* Custom themes and UI personalization
* Character customization + XP unlockables
* Daily dungeon tasks (e.g., Pomodoro challenges)

---

## License

This project is for educational purposes only and not licensed for commercial distribution.

---

## Authors
* Dhruv
* Gitaansh H Bhuradia ([LinkedIn](https://linkedin.com/in/gitaansh-h-bhuradia), [GitHub](https://github.com/Gitaanshhh))
* Phiroz

---

## Acknowledgements

* [Youtube Flutter Tutorial](https://www.youtube.com/playlist?list=PL4cUxeGkcC9jLYyp2Aoh6hcWuxFDX6PBJ)
* [Flutter Docs](https://docs.flutter.dev/)
* [Youtube Flutter Basics](https://youtu.be/1xipg02Wu8s?si=i9aoHTfERWemLev3)
* [Youtube Flutter Notes App Tutorial](https://www.youtube.com/watch?v=NuSb0wq9K-I)
* [Firebase for Flutter](https://firebase.flutter.dev/)
* [Material Design](https://m3.material.io/)
* Inspired by the *Solo Leveling* manhwa

---
