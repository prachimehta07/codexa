# Code Analysis Platform

AI-powered competitive programming platform for coding practice and performance analysis.

## Project Overview

A platform where users solve Python coding problems, get AI-powered performance analysis, compare solutions with others, and track progress on leaderboards.

## Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 5
- **Database**: MongoDB + Mongoose
- **Auth**: JWT + bcryptjs
- **Real-time**: Socket.IO
- **AI**: Ollama (Qwen2.5-Coder 7b) for code analysis
- **Testing**: Jest (22 tests passing)

### Frontend
- **Framework**: React 18 + Vite 5
- **Styling**: Tailwind CSS 3
- **State**: Zustand
- **Routing**: React Router 6
- **Code Editor**: Monaco Editor
- **Animations**: Framer Motion

## Directory Structure

```
backend/
├── src/
│   ├── app.js              # Express app setup
│   ├── server.js           # Entry point (HTTP + Socket.IO)
│   ├── config/             # DB and Ollama configuration
│   ├── controllers/        # Route handlers (8 controllers)
│   ├── middlewares/        # Auth, validation, error handling
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API route definitions
│   ├── services/           # Business logic (AI, code runner, etc.)
│   └── utils/             # Utilities
├── scripts/                # Seed, warm-up scripts
├── tests/                  # Jest tests
└── docs/                   # API documentation

frontend/
├── src/
│   ├── api/                # Axios configuration
│   ├── components/
│   │   ├── layout/         # MainLayout, AuthLayout, ProtectedRoutes
│   │   └── ui/             # Button, Card, CodeBlock, Input, etc.
│   ├── features/
│   │   ├── admin/          # Admin dashboard
│   │   ├── auth/           # Login, Signup
│   │   ├── dashboard/      # User dashboard
│   │   └── landing/        # Landing page
│   ├── pages/
│   │   ├── app/            # App pages (TodayProblem, Archive, History, Stats)
│   │   └── ...
│   ├── store/              # Zustand state management
│   ├── utils/
│   ├── App.jsx             # Root component
│   ├── main.jsx            # Entry point
│   └── routes.jsx          # React Router configuration
└── public/
```

## API Endpoints

| Route | Description |
|-------|-------------|
| `/api/auth` | Signup, Login |
| `/api/health` | Health checks |
| `/api/users` | User profile (protected) |
| `/api/problems` | Problem CRUD (protected) |
| `/api/submissions` | Code submission and execution |
| `/api/comparison` | AI solution comparison |
| `/api/stats` | User statistics |
| `/api/leaderboard` | Global rankings |
| `/api/admin` | Admin-only operations |

## Key Environment Variables

```
PORT=5000
MONGO_URI=mongodb+srv://...
FRONTEND_URL=http://localhost:3000
JWT_SECRET=...
JWT_EXPIRES_IN=1d
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5-coder:7b
OLLAMA_TIMEOUT_MS=30000
CODE_TIMEOUT_MS=5000
MAX_SUBMISSIONS_PER_HOUR=50
```

## Features

- [x] User authentication (JWT)
- [x] Problem set management
- [x] Code submission with sandbox execution
- [x] AI-powered performance analysis (time/space complexity)
- [x] AI-powered explanation of test case results
- [x] Solution comparison with top performers
- [x] Global leaderboard
- [x] User statistics and solve times
- [x] Admin dashboard

## TODO

- [ ] Docker deployment
- [ ] Multi-language support (currently Python only)
- [ ] Real-time WebSocket updates
- [ ] Detailed problem difficulty tags
- [ ] Categories/topics system
- [ ] Contest system
