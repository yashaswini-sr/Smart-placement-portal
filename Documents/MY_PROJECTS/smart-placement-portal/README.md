# Smart Placement Portal

An AI-powered campus placement management system with three role-based dashboards: **Student**, **Recruiter**, and **Placement Cell**.

## Tech Stack

- **Frontend:** React (Vite) + Tailwind CSS + React Router
- **Backend:** Node.js + Express
- **Database:** MongoDB (Atlas)
- **AI:** Google Gemini API
- **Auth:** JWT-based, role-based access control
- **Deployment:** Frontend → Vercel | Backend → Render | DB → MongoDB Atlas

## Features

### Student Dashboard
- AI-powered mock interview (AI asks questions, evaluates responses)
- Aptitude question practice with AI-generated performance analysis
- AI ATS resume analyzer (score + feedback against job descriptions)
- Resume builder
- View placement cell announcements
- View published companies and apply to them

### Recruiter Dashboard
- Post job openings / company details
- View and manage applicants
- Shortlist candidates

### Placement Cell Dashboard
- Publish companies for students to apply to
- Post announcements
- Approve/manage recruiters
- View overall placement analytics

## Project Structure

```
smart-placement-portal/
├── backend/
│   ├── config/          # DB connection, env config
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API route definitions
│   ├── controllers/     # Route logic
│   ├── middleware/      # Auth middleware, error handling
│   ├── server.js
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── pages/       # Page-level components (per dashboard)
│   │   ├── components/  # Reusable UI components
│   │   ├── context/     # Auth context / global state
│   │   ├── api/         # API call functions (axios instances)
│   │   └── App.jsx
└── README.md
```

## Build Roadmap (7 Days)

| Day | Milestone |
|-----|-----------|
| 1 | Project setup — backend/frontend skeleton, DB connection |
| 2 | Authentication — signup/login for all 3 roles, JWT, protected routes |
| 3 | Placement Cell: post companies/announcements. Student: view them |
| 4 | Student: apply to companies. Recruiter: view/shortlist applicants |
| 5 | AI Feature: Resume Builder + AI ATS Resume Analyzer (Gemini integration) |
| 6 | AI Feature: Mock Interview + Aptitude Practice with AI analysis |
| 7 | Polish, testing, and deployment |

## Environment Variables (backend/.env)

```
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_random_secret_string
GEMINI_API_KEY=your_gemini_api_key   # added on Day 5
```

## Getting Started

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

## Status

🚧 In development — Day 1 of 7
