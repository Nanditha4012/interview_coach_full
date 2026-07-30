# AI Interview Coach

> A full-stack AI-powered web app that takes your resume and a job description, generates tailored interview questions, scores your answers in real time, and produces a detailed feedback report — helping you prepare for any job interview.

---

## Live Demo

| Service | URL |
|---|---|
| Frontend | https://ai-interview-coach.vercel.app |
| Backend API | https://ai-interview-coach-api.vercel.app |
| Health Check | https://ai-interview-coach-api.vercel.app/api/health |

---

## What It Does

1. User uploads their resume (PDF) and pastes a job description
2. AI reads both and generates 10 tailored interview questions
3. User answers each question one by one (like a real interview)
4. AI scores every answer (1–10) with detailed feedback and a model answer
5. Final report shows total score, per-question breakdown, and improvement tips

---

## Features

| Feature | Description |
|---|---|
| Resume PDF Parsing | Extracts text from uploaded PDF using `pdf-parse` |
| AI Question Generation | Groq llama-3.3-70b generates role-specific questions |
| Answer Scoring | AI scores each answer 1–10 with feedback |
| Model Answers | AI shows the ideal answer for every question |
| Session History | All past interview sessions saved per user |
| Shareable Report | Unique report URL to share with mentors |
| Dark / Light Mode | Theme toggle with localStorage persistence |
| JWT Auth | Secure login with httpOnly cookies |

---

## Tech Stack

### Backend

| Technology | Purpose |
|---|---|
| Node.js 18 + Express.js | REST API server |
| MongoDB Atlas | Store users, sessions, questions, answers |
| Mongoose ODM | Schema modeling |
| JWT (httpOnly cookies) | Authentication |
| bcryptjs | Password hashing |
| Groq AI SDK | llama-3.3-70b for question generation + scoring |
| pdf-parse | Extract text from uploaded PDF resumes |
| multer | Handle multipart file uploads |
| dotenv | Environment variable management |

### Frontend

| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework |
| Tailwind CSS | Styling |
| Framer Motion | Page transitions and animations |
| Lucide React | Icons |
| React Router v6 | Client-side routing |
| Axios | HTTP client with credentials |

### Deployment

| Layer | Platform |
|---|---|
| Frontend | Vercel (static build) |
| Backend | Vercel (serverless functions) |
| Database | MongoDB Atlas (M0 Free) |
| AI | Groq API (Free tier) |

---

## System Architecture

```
┌─────────────────────────────────────────────────┐
│              Frontend (React + Vite)             │
│   Upload Resume → Answer Questions → View Report │
└───────────────────────┬─────────────────────────┘
                        │ HTTPS + httpOnly Cookie
                        ▼
┌─────────────────────────────────────────────────┐
│         Backend API (Vercel Serverless)          │
│              Express.js + Node.js 18             │
│                                                  │
│  ┌──────────┐  ┌───────────┐  ┌─────────────┐  │
│  │  Auth    │  │ Interview │  │   Report    │  │
│  │Controller│  │Controller │  │  Controller │  │
│  └──────────┘  └───────────┘  └─────────────┘  │
│                      │                           │
│              ┌───────┴────────┐                  │
│              │  Groq Utility  │                  │
│              │ (AI Wrapper)   │                  │
│              └───────┬────────┘                  │
└──────────────────────┼──────────────────────────┘
                       │
          ┌────────────┴──────────┐
          ▼                       ▼
   MongoDB Atlas             Groq AI API
   (users, sessions)    (llama-3.3-70b-versatile)
```

---

## Database Collections

### `users`
```
{
  _id,
  name: String,
  email: String (unique),
  passwordHash: String (bcrypt),
  createdAt: Date
}
```

### `sessions`
```
{
  _id,
  userId: ObjectId → User,
  jobTitle: String,           // extracted from JD
  company: String,            // extracted from JD (optional)
  resumeText: String,         // parsed from uploaded PDF
  jobDescription: String,     // raw JD pasted by user
  questions: [
    {
      id: Number,
      question: String,
      type: String,           // "technical" | "behavioral" | "situational" | "role-specific"
      answer: String,
      score: Number,          // 1–10, null until answered
      feedback: String,       // AI feedback on the answer
      betterAnswer: String,   // AI model answer
      answeredAt: Date
    }
  ],
  totalScore: Number,         // average of all question scores
  status: String,             // "in_progress" | "completed"
  createdAt: Date,
  completedAt: Date
}
```

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Create account |
| POST | `/login` | Public | Login → set httpOnly cookie |
| POST | `/logout` | Auth | Clear cookie |
| GET | `/me` | Auth | Get current user |

### Interview — `/api/interview`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/start` | Auth | Upload resume PDF + paste JD → returns session with 10 questions |
| POST | `/:sessionId/answer` | Auth | Submit answer for one question → returns score + feedback |
| GET | `/:sessionId` | Auth | Get full session with all questions and answers |
| GET | `/history` | Auth | List all past sessions for logged-in user |
| DELETE | `/:sessionId` | Auth | Delete a session |

### Report — `/api/report`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/:sessionId` | Auth | Get final report with total score + breakdown |

---

## AI Prompt Design

### Step 1 — Generate Questions

```
System: You are an expert technical interviewer at a top tech company.
        Your job is to generate realistic interview questions tailored
        to the candidate's resume and the job they are applying for.

User:
Resume:
"""
{resumeText}
"""

Job Description:
"""
{jobDescription}
"""

Generate exactly 10 interview questions. Distribution:
- 3 technical questions (based on skills in the resume + JD)
- 3 behavioral questions (STAR format, related to the role)
- 2 role-specific questions (unique to this job title)
- 2 situational questions (hypothetical scenarios)

Return ONLY valid JSON in this format:
{
  "jobTitle": "...",
  "company": "...",
  "questions": [
    { "id": 1, "question": "...", "type": "technical" },
    { "id": 2, "question": "...", "type": "behavioral" },
    ...
  ]
}
```

### Step 2 — Score an Answer

```
System: You are a strict but fair interview evaluator.
        Score the candidate's answer and give actionable feedback.

User:
Interview Question: {question}
Question Type: {type}
Candidate's Answer: {answer}

Evaluate this answer and return ONLY valid JSON:
{
  "score": 7,
  "feedback": "Your answer was clear but lacked a specific example...",
  "strengths": ["Good structure", "Mentioned relevant technology"],
  "improvements": ["Add a concrete example", "Quantify the outcome"],
  "betterAnswer": "A strong answer would be: 'In my previous role at X, I...'"
}

Score guide:
1-3: Poor — missing key points, off-topic
4-6: Average — correct but vague or incomplete
7-8: Good — clear, relevant, with examples
9-10: Excellent — specific, quantified, well-structured
```

---

## Frontend Pages

### `/` — Landing Page
- Hero section explaining the product
- "Start Free" CTA
- How it works (3 steps)
- Feature highlights

### `/login` — Login / Register
- Toggle between login and register
- Email + password form
- JWT cookie set on success

### `/dashboard` — User Dashboard
- List of all past sessions with score badges
- "Start New Interview" button
- Quick stats: total sessions, average score, best score

### `/interview/new` — Start Interview
- Step 1: Upload resume PDF (drag & drop)
- Step 2: Paste job description
- Step 3: Click "Generate Questions" → loading state while AI processes
- Redirect to `/interview/:id` on success

### `/interview/:id` — Interview Session
- Question displayed one at a time (progress: 3/10)
- Large textarea for the answer
- "Submit Answer" button → AI scores in real time
- Score + feedback shown inline after submission
- "Next Question" to proceed
- Cannot go back to previous questions (simulates real interview)

### `/report/:id` — Final Report
- Overall score with circular progress indicator
- Per-question breakdown table
- Color-coded scores (red < 5, yellow 5–7, green ≥ 8)
- AI feedback and model answer for each question
- "Share Report" button (copies link)
- "Start New Interview" button

---

## Project Folder Structure

```
interview-coach/
│
├── backend/
│   ├── api/
│   │   └── index.js              # Vercel serverless entry point
│   ├── app.js                    # Express setup, CORS, routes
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js    # register, login, logout, me
│   │   └── interview.controller.js  # start, answer, getSession, history
│   ├── middlewares/
│   │   ├── authenticate.js       # JWT cookie verify → req.user
│   │   └── errorHandler.js       # Global error formatter
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── Session.js            # Session + questions schema
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── interview.routes.js
│   ├── utils/
│   │   ├── groq.js               # Groq API wrapper (generateQuestions, scoreAnswer)
│   │   ├── asyncHandler.js       # Async error wrapper
│   │   ├── ApiError.js           # Custom error class
│   │   ├── ApiResponse.js        # Consistent response format
│   │   └── seedAdmin.js          # Optional: seed test user
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axios.js          # Axios instance with credentials
│   │   │   ├── auth.api.js       # login, register, logout, me
│   │   │   └── interview.api.js  # start, answer, getSession, history
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   └── ui/
│   │   │       ├── ScoreBadge.jsx
│   │   │       ├── ProgressBar.jsx
│   │   │       └── FileUpload.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── hooks/
│   │   │   └── useAuth.js
│   │   ├── pages/
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── NewInterview.jsx
│   │   │   ├── InterviewSession.jsx
│   │   │   └── Report.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── vercel.json                   # Route: /api/* → backend, /* → frontend
└── README.md
```

---

## Environment Variables

### Backend `.env`

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/interviewcoach
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
```

### Frontend `.env`

```env
VITE_API_BASE_URL=http://localhost:5000
```

---

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/yourusername/ai-interview-coach.git
cd ai-interview-coach

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure environment

```bash
# Backend
cd backend
cp .env.example .env
# Fill in MONGO_URI and GROQ_API_KEY
```

Get your free Groq API key at: https://console.groq.com

### 3. Run locally

```bash
# Terminal 1 — Backend
cd backend && npm run dev     # runs on http://localhost:5000

# Terminal 2 — Frontend
cd frontend && npm run dev    # runs on http://localhost:5173
```

---

## Vercel Deployment

### `vercel.json` (project root)

```json
{
  "version": 2,
  "builds": [
    {
      "src": "backend/api/index.js",
      "use": "@vercel/node"
    },
    {
      "src": "frontend/package.json",
      "use": "@vercel/static-build",
      "config": { "distDir": "dist" }
    }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "backend/api/index.js" },
    { "src": "/(.*)", "dest": "frontend/dist/$1" }
  ]
}
```

### Vercel Environment Variables (Backend)

Set these in Vercel → Project Settings → Environment Variables:

```
MONGO_URI
JWT_SECRET
JWT_EXPIRES_IN=7d
NODE_ENV=production
FRONTEND_URL=https://your-frontend.vercel.app
GROQ_API_KEY
```

### MongoDB Atlas Setup

1. Create free M0 cluster at mongodb.com/atlas
2. Database Access → Add user with read/write permissions
3. Network Access → Add IP → Allow from anywhere (`0.0.0.0/0`)
4. Get connection string → paste into `MONGO_URI`

---

## Build Timeline (2 Weeks)

### Week 1 — Backend

| Day | Task |
|---|---|
| Day 1 | Project setup, Express app, MongoDB connection, basic routes |
| Day 2 | User model + auth controller (register, login, JWT cookies) |
| Day 3 | Groq utility — `generateQuestions()` function + test with Postman |
| Day 4 | Groq utility — `scoreAnswer()` function + Session model |
| Day 5 | Interview controller — `/start` and `/answer` endpoints |
| Day 6 | Interview controller — `/history` and `/report` endpoints |
| Day 7 | Test all routes with Postman, fix edge cases, deploy backend to Vercel |

### Week 2 — Frontend

| Day | Task |
|---|---|
| Day 8 | Vite setup, Tailwind, Axios instance, AuthContext, ProtectedRoute |
| Day 9 | Landing page + Login/Register page |
| Day 10 | Dashboard page (session history list) |
| Day 11 | NewInterview page (PDF upload + JD input + generate flow) |
| Day 12 | InterviewSession page (question → answer → score loop) |
| Day 13 | Report page (full score breakdown) |
| Day 14 | Polish UI, dark mode, deploy frontend, test end-to-end |

---

## Key Code — Groq Utility (`backend/utils/groq.js`)

```js
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const generateQuestions = async (resumeText, jobDescription) => {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: 'You are an expert technical interviewer. Return only valid JSON.',
      },
      {
        role: 'user',
        content: `Resume:\n"""\n${resumeText}\n"""\n\nJob Description:\n"""\n${jobDescription}\n"""\n\nGenerate exactly 10 interview questions.\nDistribution: 3 technical, 3 behavioral, 2 role-specific, 2 situational.\n\nReturn JSON:\n{\n  "jobTitle": "...",\n  "company": "...",\n  "questions": [\n    { "id": 1, "question": "...", "type": "technical" }\n  ]\n}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  const raw = response.choices[0].message.content;
  const json = raw.match(/\{[\s\S]*\}/)?.[0];
  return JSON.parse(json);
};

const scoreAnswer = async (question, type, answer) => {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: 'You are a strict but fair interview evaluator. Return only valid JSON.',
      },
      {
        role: 'user',
        content: `Question: ${question}\nType: ${type}\nAnswer: ${answer}\n\nReturn JSON:\n{\n  "score": 7,\n  "feedback": "...",\n  "strengths": ["..."],\n  "improvements": ["..."],\n  "betterAnswer": "..."\n}`,
      },
    ],
    temperature: 0.5,
    max_tokens: 1000,
  });

  const raw = response.choices[0].message.content;
  const json = raw.match(/\{[\s\S]*\}/)?.[0];
  return JSON.parse(json);
};

module.exports = { generateQuestions, scoreAnswer };
```

---

## Key Code — Interview Controller (`backend/controllers/interview.controller.js`)

```js
const pdfParse = require('pdf-parse');
const Session = require('../models/Session');
const { generateQuestions, scoreAnswer } = require('../utils/groq');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// POST /api/interview/start
const startInterview = asyncHandler(async (req, res) => {
  const { jobDescription } = req.body;
  const file = req.file;

  if (!file || !jobDescription) {
    throw new ApiError(400, 'Resume PDF and job description are required.');
  }

  // Parse PDF
  const parsed = await pdfParse(file.buffer);
  const resumeText = parsed.text.slice(0, 4000); // limit tokens

  // Generate questions via Groq
  const { jobTitle, company, questions } = await generateQuestions(resumeText, jobDescription);

  // Save session
  const session = await Session.create({
    userId: req.user.id,
    jobTitle,
    company,
    resumeText,
    jobDescription,
    questions: questions.map(q => ({ ...q, score: null, answer: '', feedback: '', betterAnswer: '' })),
    status: 'in_progress',
  });

  res.status(201).json(new ApiResponse(201, { session }, 'Interview started.'));
});

// POST /api/interview/:sessionId/answer
const submitAnswer = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const { questionId, answer } = req.body;

  const session = await Session.findOne({ _id: sessionId, userId: req.user.id });
  if (!session) throw new ApiError(404, 'Session not found.');

  const q = session.questions.find(q => q.id === questionId);
  if (!q) throw new ApiError(404, 'Question not found.');
  if (q.score !== null) throw new ApiError(400, 'Already answered.');

  // Score the answer via Groq
  const result = await scoreAnswer(q.question, q.type, answer);

  q.answer = answer;
  q.score = result.score;
  q.feedback = result.feedback;
  q.strengths = result.strengths;
  q.improvements = result.improvements;
  q.betterAnswer = result.betterAnswer;
  q.answeredAt = new Date();

  // Check if all answered
  const allAnswered = session.questions.every(q => q.score !== null);
  if (allAnswered) {
    const total = session.questions.reduce((sum, q) => sum + q.score, 0);
    session.totalScore = Math.round((total / session.questions.length) * 10) / 10;
    session.status = 'completed';
    session.completedAt = new Date();
  }

  await session.save();

  res.json(new ApiResponse(200, {
    score: result.score,
    feedback: result.feedback,
    strengths: result.strengths,
    improvements: result.improvements,
    betterAnswer: result.betterAnswer,
    sessionComplete: allAnswered,
    totalScore: session.totalScore,
  }, 'Answer submitted.'));
});

module.exports = { startInterview, submitAnswer };
```

---

## What to Say in the Interview About This Project

**"What does it do?"**
> "It's an AI-powered mock interview tool. You upload your resume and paste a job description. The backend uses pdf-parse to extract the resume text, sends it along with the JD to Groq's llama-3.3-70b model, and gets back 10 tailored interview questions. You answer each one, and the AI scores it from 1 to 10 with detailed feedback and a model answer. The final report shows your total score and breakdown per question."

**"What was the hardest part?"**
> "Getting consistent JSON back from the LLM. Sometimes it would wrap the JSON in markdown code blocks or add extra text. I solved it with a regex to extract the JSON object from the response before parsing."

**"How does it scale?"**
> "Each API call is stateless — MongoDB stores the session, and Groq handles the compute. To scale, I'd add a job queue like BullMQ so question generation runs async instead of blocking the HTTP response."

---

## Disadvantages

1. Groq free tier has rate limits — heavy usage can hit the limit
2. PDF parsing may lose formatting from complex layouts
3. No voice input — answers are text only (a real interview is verbal)
4. AI scoring is not 100% consistent — same answer may get slightly different scores on different runs
5. No offline mode — fully dependent on Groq API availability

---

## Future Enhancements

1. **Voice Mode** — record spoken answers, transcribe with Whisper, then score
2. **Follow-up Questions** — AI asks follow-up based on your answer (conversational flow)
3. **Company-Specific Mode** — preloaded question banks for Google, Amazon, Microsoft
4. **Peer Review** — share your session with a friend for human feedback
5. **Resume Improvement Suggestions** — AI identifies gaps between resume and JD before the interview
6. **Leaderboard** — compare your score to others who applied for the same role type

---

## Conclusion

AI Interview Coach demonstrates the full stack of modern web development — REST API design, JWT authentication, MongoDB data modeling, file upload handling, and LLM prompt engineering — combined into a product that solves a real, everyday problem. The project shows not just that you can connect an AI API, but that you understand how to design the prompt, parse structured output reliably, and build a complete user experience around it. This combination of full-stack engineering and applied AI is exactly what the industry is hiring for in 2025 and beyond.

---

*Built with Node.js + Express + MongoDB + React + Groq AI. Deployed on Vercel.*
