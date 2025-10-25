# Level Up - Web-based Habit and Quest Tracker App

## TO DO :
- Reward system
- Verify Resetting - maybe set local timezone when signing up or automatically 
- Habit traking backend logic
- Data viz
- User details and leveling sys
- Improve UI

## Overview

Level Up is a web-based productivity and habit tracking application inspired by the Solo Leveling universe. It helps users manage daily, weekly, and monthly goals and track both positive habits to build and negative habits to break. Gamified systems like XP, streaks, and leveling motivate consistent self-improvement.

This project is developed as part of a Software Engineering Lab by a team of three students with a background in web development, Python, and databases. It is built using HTML, CSS, and JavaScript for the frontend and FastAPI for the backend with MongoDB for persistent storage.

## Features

- Create and manage daily, weekly, and monthly tasks
- Add quests for short-term and long-term goals
- Track positive and negative habits
- XP and leveling system
- Progress analytics with charts
- User authentication using JWT
- Responsive UI with light and dark themes
- REST API with CRUD functionality
- MongoDB database integration

## Tech Stack

| Layer                | Technology Used                     |
|----------------------|-------------------------------------|
| Frontend             | HTML, CSS, JavaScript               |
| Backend              | FastAPI (Python)                    |
| Database             | MongoDB                             |
| Authentication       | JWT                                 |
| Charts               | Chart.js                            |
| Version Control      | Git and GitHub                      |
| Deployment           | GitHub Pages (Frontend), Render/Railway (Backend) |
| Project Management   | GitHub Projects                     |

## Abstract

Level Up is a gamified web application that transforms productivity into an engaging experience. It allows users to track habits and quests, gain XP for progress, and level up through consistent effort. Built using HTML, CSS, JavaScript, FastAPI, and MongoDB, it focuses on a clean interface, fast performance, and engaging feedback mechanisms.

## Folder Structure

```
levelup/
│
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── app.js
│       └── appDb.js
│
└── backend/
    ├── main.py
    ├── scheduler.py
    ├── models/
    │   ├── user.py
    │   ├── habits.py
    │   ├── goals.py
    │   └── tasks.py
    ├── routes/
    │   ├── route.py
    │   ├── habits_route.py
    │   ├── goals_route.py
    │   └── reset_route.py
    ├── config/
    │   ├── database.py
    │   └── databaseFile.py
    ├── schema/
    │   └── schemas.py
    ├── data/
    │   └── tasks.json
    └── requirements.txt
```

## API Endpoints

| Endpoint | Method | Description |
|-----------|--------|-------------|
| /auth/register | POST | Register a new user |
| /auth/login | POST | Authenticate user and return JWT |
| /habits/ | GET, POST, PUT, DELETE | CRUD operations for habits |
| /goals/ | GET, POST, PUT, DELETE | CRUD operations for goals |
| /tasks/ | GET, POST, PUT, DELETE | CRUD operations for tasks |
| /stats/ | GET | Retrieve XP, level, streak, and analytics |

## Setup Instructions

### Backend Setup

```bash
git clone https://github.com/Gitaanshhh/LevelUp.git
cd LevelUp/backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Environment Configuration:

Create a .env file in the backend directory with the following:

```
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/levelup
SECRET_KEY=your_jwt_secret
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

### Frontend Setup

The frontend uses vanilla HTML, CSS, and JavaScript. Simply open the index.html file in a web browser or use a local server:

```bash
cd ../frontend
python -m http.server 8080
```

Ensure the API base URL in the JavaScript files matches the backend host (e.g., http://127.0.0.1:8000).

## Deployment

- Frontend: Deploy to GitHub Pages
- Backend: Deploy FastAPI app to Render or Railway
- Database: Use MongoDB Atlas for cloud-hosted data

## Project Timeline

| Week   | Milestone                                                                        |
|--------|----------------------------------------------------------------------------------|
| Week 1 | Project setup, backend API routes, MongoDB connection, frontend skeleton        |
| Week 2 | Implement XP logic, authentication, charts, integration, testing, and deployment |

## Team Roles

| Member      | Responsibilities                                            |
|-------------|-------------------------------------------------------------|
| Gitaansh    | Backend (FastAPI, MongoDB), Habit and Quest APIs, Integration |
| Phiroz      | Frontend (HTML, CSS, JavaScript), UI/UX Design, Streak System |
| Dhruv       | XP System, Analytics, Authentication and Security           |
| All Members | Testing, Documentation, Deployment                          |

## Future Scope

- Social leaderboard and friend challenges
- AI-generated habit and goal recommendations
- Notifications and reminders
- Advanced analytics and performance dashboard
- Customizable UI themes and avatars
- Offline mode using IndexedDB

---

## License

This project is for educational purposes only and not licensed for commercial use.

## Authors

- Gitaansh H Bhuradia ([LinkedIn](https://linkedin.com/in/gitaansh-h-bhuradia), [GitHub](https://github.com/Gitaanshhh))
- Phiroz
- Dhruv

## Acknowledgements

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Render FastAPI Deployment Guide](https://render.com/docs/deploy-fastapi)
- Inspired by Solo Leveling
