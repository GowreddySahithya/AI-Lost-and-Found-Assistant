# 🔍 AI Lost & Found Assistant

A production-ready full-stack application built to report, search, and match lost and found items powered by AI image & text matching.

## 🚀 Tech Stack

### Frontend
- **Framework**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Routing**: [React Router DOM](https://reactrouter.com/)
- **API Client**: [Axios](https://axios-http.com/)
- **Form Management**: [React Hook Form](https://react-hook-form.com/)

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **ORM & DB**: [SQLAlchemy](https://www.sqlalchemy.org/) + [SQLite](https://www.sqlite.org/)
- **Data Validation**: [Pydantic v2](https://docs.pydantic.dev/)
- **Authentication**: JWT Libraries (`PyJWT`, `passlib[bcrypt]`) ready for auth module
- **Environment**: Python Virtual Environment (`venv`)

---

## 📁 Directory Structure & Clean Architecture

```text
AI-Lost-And-Found/
│
├── frontend/                     # React 19 Frontend Application
│   ├── src/
│   │   ├── assets/               # Static assets (images, icons, vectors)
│   │   ├── components/           # Reusable UI components (Navbar, Footer, Badges)
│   │   ├── pages/                # Page views (Home, NotFound, Item Listing, etc.)
│   │   ├── layouts/              # Main application layout wrappers
│   │   ├── services/             # Axios API instances & API communication methods
│   │   ├── hooks/                # Custom React hooks (e.g. useAuth, useFetch)
│   │   ├── context/              # React Context state management
│   │   ├── routes/               # Centralized React Router configuration
│   │   ├── App.jsx               # Application root shell
│   │   ├── main.jsx              # DOM entrypoint
│   │   └── index.css             # Tailwind CSS entrypoint & theme tokens
│   │
│   ├── public/                   # Public static files
│   ├── package.json              # Frontend node dependencies & scripts
│   └── vite.config.js            # Vite configuration
│
├── backend/                      # FastAPI Clean Architecture Backend
│   ├── app/
│   │   ├── api/                  # API endpoints and route controllers
│   │   ├── models/               # SQLAlchemy ORM database models
│   │   ├── schemas/              # Pydantic request/response validation schemas
│   │   ├── services/             # Core business logic layer
│   │   ├── database/             # SQLAlchemy engine, session maker & connection setup
│   │   ├── core/                 # App configuration & environment settings
│   │   ├── utils/                # Utility helpers & common functions
│   │   ├── uploads/              # Local storage directory for user uploads
│   │   ├── ai/                   # AI visual & text matching services
│   │   ├── email/                # Email notification dispatch services
│   │   └── main.py               # FastAPI application initialization & middleware
│   │
│   ├── requirements.txt          # Python package dependencies
│   └── .env                      # Environment configuration file
│
├── README.md                     # Project overview and quickstart guide
└── .gitignore                    # Version control ignore definitions
```

---

## 🛠️ Quick Start Guide

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# Mac/Linux:
# source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run backend development server
uvicorn app.main:app --reload --port 8000
```

Backend will be running at: `http://127.0.0.1:8000`
Health endpoint: `http://127.0.0.1:8000/api/health`

### 2. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Run frontend development server
npm run dev
```

Frontend will be running at: `http://localhost:5173`

---

## 🌐 API Verification

### Health Check Endpoint
- **URL**: `GET /api/health`
- **Response**:
```json
{
  "status": "ok"
}
```
