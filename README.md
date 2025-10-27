# Level Up - Gamified Habit & Quest Tracker

A web-based productivity and habit tracking application inspired by Solo Leveling. Transform your daily habits into an engaging experience through gamification with XP, levels, and streaks.

## ✨ Features

- **Task Management**: Create and track daily tasks with deadlines
- **Goal Tracking**: Set and monitor long-term objectives  
- **Habit Building**: Develop consistent daily routines
- **Gamification**: Earn XP, level up, and maintain streaks
- **Clean UI**: Minimal, modern interface with dark theme
- **Backend API**: Full REST API with MongoDB storage
- **Real-time Sync**: Frontend automatically syncs with backend

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- MongoDB (local or Atlas)
- Modern web browser

### Backend Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Configure MongoDB connection in `backend/config/database.py`

3. Start the backend server:
```bash
cd backend
uvicorn main:app --reload
```

The API will be available at `http://127.0.0.1:8000`

### Frontend Setup

1. Open `frontend/home.html` in your browser, or
2. Use a local server:
```bash
cd frontend
python -m http.server 8080
```

Then navigate to `http://localhost:8080/home.html`

## 📁 Project Structure

```
LevelUp/
├── backend/
│   ├── main.py              # FastAPI application entry point
│   ├── scheduler.py         # Background task scheduler
│   ├── routes/              # API route handlers
│   │   ├── route.py         # Tasks endpoints
│   │   ├── goals_route.py   # Goals endpoints
│   │   ├── habits_route.py  # Habits endpoints
│   │   └── reset_route.py   # Reset/admin endpoints
│   ├── models/              # Pydantic models
│   ├── config/              # Database configuration
│   └── schema/              # Data schemas
├── frontend/
│   ├── home.html            # Dashboard page
│   ├── tasks.html           # Tasks page
│   ├── goals.html           # Goals page
│   ├── habits.html          # Habits page
│   ├── profile.html         # User profile page
│   ├── css/                 # Stylesheets
│   └── js/                  # JavaScript files
│       ├── api.js           # Backend API service
│       ├── data-manager.js  # Data management layer
│       ├── home.js          # Dashboard logic
│       ├── navbar.js        # Navigation bar with user stats
│       └── theme.js         # Theme switcher
└── requirements.txt         # Python dependencies

## 🔌 API Endpoints

### Tasks
- `GET /tasks/` - Get all tasks
- `POST /tasks/` - Create new task
- `GET /tasks/{id}` - Get specific task
- `PUT /tasks/{id}` - Update task
- `DELETE /tasks/{id}` - Delete task

### Goals
- `GET /goals/` - Get all goals
- `POST /goals/` - Create new goal
- `GET /goals/{id}` - Get specific goal
- `PUT /goals/{id}` - Update goal
- `DELETE /goals/{id}` - Delete goal

### Habits
- `GET /habits/` - Get all habits
- `POST /habits/` - Create new habit
- `GET /habits/{id}` - Get specific habit
- `PUT /habits/{id}` - Update habit
- `DELETE /habits/{id}` - Delete habit

## 🎨 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: FastAPI (Python)
- **Database**: MongoDB
- **Styling**: Custom CSS with dark theme
- **Charts**: Chart.js (for profile analytics)

## 📝 Recent Cleanup

**Files Removed:**
- `frontend/js/app.js` (unused)
- `backend/backend.txt` (old planning notes)
- `backend/data/tasks.json` (replaced by MongoDB)

**Code Simplified:**
- Replaced complex `appDb.js` with clean `data-manager.js`
- Created `api.js` service layer for all backend calls
- Updated all pages to use new architecture
- Fixed navigation routing between pages
- Added user info (level & XP) to navbar

## 🔧 Configuration

Edit `frontend/js/api.js` to change API URL:
```javascript
const API_CONFIG = {
    BASE_URL: 'http://127.0.0.1:8000',  // Change this for production
    ...
};
```

## 📊 Database Schema

**Tasks:**
```json
{
  "title": "string",
  "description": "string",
  "difficulty": "easy|medium|hard",
  "deadline": "date",
  "completed": "boolean"
}
```

**Goals:**
```json
{
  "title": "string",
  "description": "string",
  "difficulty": "easy|medium|hard",
  "progress": "number",
  "deadline": "date"
}
```

**Habits:**
```json
{
  "title": "string",
  "description": "string",
  "difficulty": "easy|medium|hard",
  "frequency": "number",
  "progress": "number"
}
```

## 🤝 Contributing

This is a student project for Software Engineering Lab. Feel free to fork and modify for your own use!

## 📄 License

See LICENSE file for details.

## TO DO :
- Reward system
- Verify Resetting - set local timezone
- Habit tracking backend logic improvements
- Enhanced data visualization
- User authentication system
- Profile customization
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
