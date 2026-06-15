# ATHLETICA — Sports Professional Networking Platform

A production-ready full-stack platform connecting athletes, coaches, recruiters, and agents. Built with **Next.js 14**, **FastAPI**, and **PostgreSQL**.

## 🚀 Quick Start

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

### Run the Application

```bash
# Clone / navigate to project folder
cd athletica

# Copy environment variables
cp .env.example .env

# Build and start all services
docker compose up --build
```

### Access Points
| Service | URL |
|---|---|
| **Frontend** | http://localhost:3000 |
| **Backend API** | http://localhost:8000 |
| **API Documentation** | http://localhost:8000/docs |

---

## 📁 Project Structure

```
athletica/
├── frontend/                    # Next.js 14 + TailwindCSS
│   └── src/
│       ├── app/                 # App Router pages
│       ├── components/layout/   # Navbar, Sidebar, RightPanel
│       ├── context/             # AuthContext (JWT)
│       ├── services/            # API service layer (Axios)
│       └── lib/api.ts           # Axios instance
├── backend/                     # FastAPI + SQLAlchemy
│   └── app/
│       ├── main.py              # App entry, CORS, router registration
│       ├── core/                # Config, JWT, bcrypt
│       ├── database/            # SQLAlchemy engine + session
│       ├── models/              # 9 ORM models
│       ├── schemas/             # Pydantic schemas
│       ├── routers/             # 10 API routers
│       └── auth/                # JWT dependency
├── docker-compose.yml
├── .env
└── README.md
```

---

## 🔑 Features

| Feature | Status |
|---|---|
| User Registration & Login (JWT) | ✅ |
| Sports Profile (with metrics) | ✅ |
| Skills + Endorsements | ✅ |
| Connection Requests (Accept/Reject) | ✅ |
| Feed with Posts + Likes | ✅ |
| Inbox Messaging (real-time polling) | ✅ |
| Profile Analytics Dashboard | ✅ |
| Job Board | ✅ |
| Groups & Communities | ✅ |
| Media Upload (Photos/Videos) | ✅ |

---

## 🔧 API Routes

All routes are documented at `http://localhost:8000/docs`

| Router | Prefix |
|---|---|
| Auth | `/auth` |
| Users | `/users` |
| Profiles | `/profiles` |
| Connections | `/connections` |
| Posts | `/posts` |
| Jobs | `/jobs` |
| Groups | `/groups` |
| Analytics | `/analytics` |
| Messages | `/messages` |
| Media | `/media` |

---

## 🧪 Testing the Setup

1. Open `http://localhost:8000/docs`
2. Use **POST /auth/register** to create an account
3. Use **POST /auth/login** to get a JWT token
4. Click **Authorize** (🔓) and paste the token
5. Explore all endpoints

---

## 🔐 Environment Variables

| Variable | Default | Description |
|---|---|---|
| `POSTGRES_USER` | `athletica` | DB username |
| `POSTGRES_PASSWORD` | `athletica_pass` | DB password |
| `POSTGRES_DB` | `athletica_db` | DB name |
| `SECRET_KEY` | (see .env) | JWT signing key |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend URL for frontend |

> **Important**: Change `SECRET_KEY` before deploying to production.
