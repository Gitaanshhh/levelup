# Level Up – Web-based Habit & Quest Tracker App

## Overview

**Level Up** is a web-based productivity and habit tracking application inspired by the *Solo Leveling* universe. It helps users manage **daily, weekly, and monthly goals** and track both **positive habits to build** and **negative habits to break**. Gamified systems like **XP, streaks, and leveling** motivate consistent self-improvement.

This project is developed as part of a Software Engineering Lab by a team of three students with a background in web development, Python, and databases. It is built using **React or HTML CSS JS (frontend)** and **FastAPI (backend)** with **MongoDB** for persistent storage.

---

## Features

- Create and manage **daily, weekly, and monthly tasks**
- Add **quests** (short-term and long-term goals)
- Track **positive and negative habits**
- **XP and leveling system**
- **Progress analytics** with charts
- **User authentication** (JWT-based)
- **Responsive UI** with light/dark themes
- **REST API** with CRUD functionality
- **MongoDB** database integration

---

## Tech Stack

| Layer                | Technology Used                     |
|----------------------|-------------------------------------|
| **Frontend**         | React.js or HTML CSS JS      |
| **Backend**          | FastAPI (Python)                    |
| **Database**         | MongoDB (Atlas / Local)             |
| **Auth**             | JWT-based authentication            |
| **Charts**           | Recharts / Chart.js                 |
| **Version Control**  | Git + GitHub                        |
| **Deployment**       | Vercel/Github (Frontend) + Render / Railway / Local (Backend) |
| **Project Management** | GitHub Projects

---

## Abstract

> “Level Up” is a gamified web application that transforms productivity into an engaging experience. It allows users to track habits and quests, gain XP for progress, and level up through consistent effort. Built using React, FastAPI, and MongoDB, it focuses on a clean interface, fast performance, and engaging feedback mechanisms.

---

## Folder Structure

```

levelup/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── HabitCard.jsx
│   │   │   └── QuestCard.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Habits.jsx
│   │   │   ├── Quests.jsx
│   │   │   └── Profile.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── backend/
│   └── main.py
│   ├── models/
│   │   ├── user.py
│   │   ├── habit.py
│   │   └── quest.py
│   ├── routes/
│   │   ├── auth.py
│   │   ├── habits.py
│   │   └── quests.py
│   ├── database.py
│   ├── schemas.py
│   ├── utils/
│   │   ├── auth_utils.py
│   │   └── xp_system.py
├── requirements.txt
└── .env
````

---

## API Endpoints

| Endpoint | Method | Description |
|-----------|--------|-------------|
| `/auth/register` | POST | Register a new user |
| `/auth/login` | POST | Authenticate user and return JWT |
| `/habits/` | GET / POST / PUT / DELETE | CRUD operations for habits |
| `/quests/` | GET / POST / PUT / DELETE | CRUD operations for quests |
| `/stats/` | GET | Retrieve XP, level, streak, and analytics |

---

## Setup Instructions

### Backend (FastAPI)

```bash
git clone https://github.com/<your-org>/levelup.git
cd levelup/backend
python -m venv venv
source venv/bin/activate   # or venv\Scripts\activate on Windows
pip install -r requirements.txt
uvicorn main:app --reload
````

**.env Example**

```
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/levelup
SECRET_KEY=your_jwt_secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

---

### Frontend (React)

```bash
cd ../frontend
npm install
npm run dev
```

Ensure the API base URL in `api.js` matches the backend host (e.g., `http://127.0.0.1:8000`).

---

## Deployment

* **Frontend:** Deploy to **Vercel** or **github**
* **Backend:** Deploy FastAPI app to **Render**, **Railway**, **Deta Space** or run lovally
* **Database:** Use **MongoDB Atlas** for cloud-hosted data

---

## Project Timeline (2 Weeks)

| Week       | Milestone                                                                        |
| ---------- | -------------------------------------------------------------------------------- |
| **Week 1** | Project setup, backend API routes, MongoDB connection, frontend skeleton         |
| **Week 2** | Implement XP logic, authentication, charts, integration, testing, and deployment |

---

## Team Roles

| Member          | Responsibilities                                            |
| --------------- | ----------------------------------------------------------- |
| **Gitaansh**    | Backend (FastAPI, MongoDB), Habit & Quest APIs, Integration |
| **Phiroz**      | Frontend (React or HTML CSS JS), UI/UX Design, Streak System     |
| **Dhruv**       | XP System, Analytics, Authentication & Security             |
| **All Members** | Testing, Documentation, Deployment                          |

---

## Future Scope

* Social leaderboard and friend challenges
* AI-generated habit and goal recommendations
* Notifications and reminders
* Advanced analytics and performance dashboard
* Customizable UI themes and avatars
* Offline mode using IndexedDB

---

## License

This project is for **educational purposes only** and not licensed for commercial use.

---

## Authors

* **Gitaansh H Bhuradia** ([LinkedIn](https://linkedin.com/in/gitaansh-h-bhuradia), [GitHub](https://github.com/Gitaanshhh))
* **Phiroz**
* **Dhruv**

---

## Acknowledgements

* [React Documentation](https://react.dev/)
* [FastAPI Documentation](https://fastapi.tiangolo.com/)
* [MongoDB Documentation](https://www.mongodb.com/docs/)
* [Tailwind CSS](https://tailwindcss.com/)
* [Render FastAPI Deployment Guide](https://render.com/docs/deploy-fastapi)
* Inspired by *Solo Leveling*
