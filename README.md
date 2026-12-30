# skillsUp

A practice platform for courses. A teacher builds a program of topics, skills and questions. Students join with a code, take quizzes, and see which skills they still need to work on. Both sides have an AI assistant.

**Stack:** React 19, Vite, React Router, TanStack Query, Recharts · Node.js, Express 5, MongoDB (Mongoose) · Google sign-in · OpenAI

## Features

- **Google sign-in** with two roles: teacher and student.
- **Program builder:** the teacher creates a program, adds topics and skills, uploads a PDF per topic and imports questions from a JSON file.
- **Join code:** a student joins a published program with its code.
- **Quizzes:** the student takes a quiz, gets a score and reviews their mistakes.
- **Progress:** progress per skill, with a recommendation for the weakest skill.
- **Teacher dashboard:** class overview, a chart per topic, a list of students and a report for each student.
- **AI assistant:** chat for teachers and students, limited to 50 messages per user per day.

## Requirements

- Node.js 20.19 or later
- MongoDB, installed locally or on MongoDB Atlas
- A Google OAuth Client ID (from Google Cloud Console)
- An OpenAI API key (optional: needed only for the AI assistant)

## Setup

```bash
git clone <repository-url>
cd skillsUp_project

cd server
npm install
cd ../client
npm install
```

Create `server/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/skillsup
JWT_SECRET=<long-random-string>
GOOGLE_CLIENT_ID=<your-google-client-id>
OPENAI_API_KEY=<your-openai-key>   # optional
OPENAI_MODEL=gpt-4o-mini           # optional, this is the default
PORT=4000                          # optional, this is the default
```

Create `client/.env`:

```env
VITE_GOOGLE_CLIENT_ID=<your-google-client-id>
```

The server will not start without `MONGODB_URI`, `JWT_SECRET` and `GOOGLE_CLIENT_ID`. `.env` files are not committed to Git: share their values privately.

## Running

Open two terminals:

```bash
# terminal 1
cd server
npm run dev
```

```bash
# terminal 2
cd client
npm run dev
```

- App: http://localhost:5173
- Server health check: http://localhost:4000/api/health

Vite forwards `/api` and `/uploads` to the server, so the client needs no server URL.

### Running with Docker

Needs [Docker Desktop](https://www.docker.com/products/docker-desktop/) and the two `.env` files above. MongoDB runs in its own container, so it does not need to be installed.

```bash
docker compose up --build    # build and start everything
```

- App (the production build): http://localhost:4000
- Add `http://localhost:4000` to the Authorized JavaScript origins of the Google client, or Google sign-in will fail there.

| Command | What it does |
|---|---|
| `docker compose up mongo -d` | Only MongoDB, in the background; use it with `npm run dev` and `MONGODB_URI=mongodb://127.0.0.1:27017/skillsup` |
| `docker compose exec app npm run seed` | Fill the Docker database with demo data |
| `docker compose logs -f app` | Show the server's output |
| `docker compose down` | Stop the containers (the data stays) |
| `docker compose down -v` | Stop them and delete the database |

Inside Docker the server uses `mongodb://mongo:27017/skillsup` whatever `server/.env` says; the other values come from `server/.env`. After changing code, run `docker compose up --build` again.

### Scripts

| Folder | Command | What it does |
| --- | --- | --- |
| `server` | `npm run dev` | Start the server and restart it on changes |
| `server` | `npm start` | Start the server |
| `server` | `npm test` | Run the server tests, with a temporary MongoDB (no `.env` needed; the first run downloads MongoDB) |
| `server` | `npm run seed` | Fill the database with demo data (see below) |
| `server` | `npm run seed:dev` | Add one published program with join code `TEST01` (sign up as a teacher first) |
| `client` | `npm run dev` | Start the Vite dev server |
| `client` | `npm run build` | Build for production into `client/dist` |
| `client` | `npm run preview` | Serve the production build |


## Pages

| Path | Page | Role |
| --- | --- | --- |
| `/` | Sign in and register | Everyone |
| `/teacher` | Teacher dashboard | Teacher |
| `/teacher/programs/new` | Create a program | Teacher |
| `/teacher/programs/:id/edit` | Edit a program | Teacher |
| `/student` | Student dashboard | Student |
| `/student/quiz/:programId` | Quiz and results | Student |

## API

All routes start with `/api`. Every route except `auth/google*` and `health` needs a JWT in the `Authorization: Bearer <token>` header.

| Method | Route | Who | Description |
| --- | --- | --- | --- |
| GET | `/health` | Everyone | Server health check |
| POST | `/auth/google` | Everyone | Sign in with a Google credential |
| POST | `/auth/google/register` | Everyone | Register a new user with a role (and a join code for students) |
| GET | `/auth/me` | Signed in | The current user |
| GET | `/programs` | Teacher | The teacher's programs |
| POST | `/programs` | Teacher | Create a program |
| GET | `/programs/:id` | Owner | Get a program |
| PUT | `/programs/:id` | Owner | Update a program |
| POST | `/programs/:id/topics/:topicId/pdf` | Owner | Upload a PDF to a topic |
| POST | `/programs/:id/topics/:topicId/questions` | Owner | Import questions from JSON |
| GET | `/programs/:id/analytics` | Owner | Class analytics |
| GET | `/programs/:id/students/:studentId` | Owner | Report for one student |
| POST | `/student/join` | Student | Join a program with a code |
| GET | `/student/dashboard` | Student | Courses and progress |
| POST | `/quizzes/start` | Student | Start a quiz |
| POST | `/quizzes/submit` | Student | Submit answers and get results |
| GET | `/chat/:programId` | Signed in | Get the AI conversation |
| POST | `/chat/:programId` | Signed in | Send a message to the AI assistant |
| DELETE | `/chat/:programId` | Signed in | Clear the conversation |

"Owner" means the teacher who owns the program.

## Project Structure

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/zohar-monsonego/skillsup_project?utm_source=readme&utm_medium=badge)

Each file has its CSS module next to it (`Name.module.css`); those files are not listed below.

```text
skillsUp_project/
├── CONVENTIONS.md            # shared colors, design, naming and API contract
├── docs/
│   └── WORKFLOW.md           # team rules and Definition of Done
│
├── client/                   # React + Vite
│   ├── index.html
│   ├── vite.config.js        # dev server and /api proxy
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── main.jsx          # entry: Google, React Query and router providers
│       ├── App.jsx           # routes
│       ├── constants.js      # paths and roles
│       ├── api/              # one file per server area
│       │   ├── client.js     # fetch wrapper that adds the token
│       │   ├── auth.api.js
│       │   ├── programs.api.js
│       │   ├── analytics.api.js
│       │   ├── student.api.js
│       │   ├── quizzes.api.js
│       │   └── chat.api.js
│       ├── context/
│       │   └── AuthContext.jsx   # current user and token
│       ├── components/           # shared UI
│       │   ├── RequireRole.jsx   # route guard by role
│       │   ├── Button.jsx
│       │   ├── Card.jsx
│       │   ├── ChatPanel.jsx
│       │   ├── EmptyState.jsx
│       │   ├── Modal.jsx
│       │   ├── ProgressBar.jsx
│       │   ├── ProgressRing.jsx
│       │   └── Sidebar.jsx
│       ├── styles/
│       │   ├── tokens.css        # colors, spacing, fonts
│       │   └── global.css
│       └── pages/
│           ├── AuthPage/
│           │   ├── AuthPage.jsx
│           │   ├── LoginForm.jsx
│           │   └── RegisterForm.jsx
│           ├── AdminDashboard/       # teacher home
│           │   ├── AdminDashboard.jsx
│           │   ├── useAnalytics.js
│           │   ├── Overview.jsx
│           │   ├── OverviewCards.jsx
│           │   ├── TopicChart.jsx
│           │   ├── ProgramSelect.jsx
│           │   ├── Programs.jsx
│           │   ├── Students.jsx
│           │   ├── StudentReport.jsx
│           │   ├── CopyButton.jsx
│           │   └── Assistant.jsx
│           ├── ProgramBuilder/       # create and edit a program
│           │   ├── ProgramBuilder.jsx
│           │   ├── StepDetails.jsx
│           │   ├── StepTopics.jsx
│           │   ├── StepContent.jsx
│           │   └── ProgramSummary.jsx
│           ├── StudentDashboard/     # student home
│           │   ├── StudentDashboard.jsx
│           │   ├── SummaryCards.jsx
│           │   ├── CourseCard.jsx
│           │   ├── JoinCourse.jsx
│           │   ├── MaterialsModal.jsx
│           │   ├── SkillProgress.jsx
│           │   └── StudentAssistant.jsx
│           └── QuizPage/
│               ├── QuizPage.jsx
│               ├── Question.jsx
│               ├── Results.jsx
│               └── MistakeReview.jsx
│
└── server/                   # Express + MongoDB
    ├── server.js             # entry: checks env, connects to DB, starts listening
    ├── app.js                # Express app and routes
    ├── constants.js
    ├── config/
    │   └── db.js             # MongoDB connection
    ├── models/
    │   ├── User.js
    │   ├── Program.js        # program, topics and skills
    │   ├── Question.js
    │   ├── Result.js         # quiz results
    │   ├── Conversation.js   # AI chat history
    │   └── ChatUsage.js      # daily AI message count
    ├── middleware/
    │   ├── auth.js           # JWT check and role check
    │   ├── programOwner.js   # allows only the program's teacher
    │   ├── upload.js         # PDF and JSON uploads (multer)
    │   └── errorHandler.js
    ├── routes/               # URL → controller
    │   ├── auth.routes.js
    │   ├── programs.routes.js
    │   ├── analytics.routes.js
    │   ├── student.routes.js
    │   ├── quizzes.routes.js
    │   └── chat.routes.js
    ├── controllers/          # request handlers
    │   ├── auth.controller.js
    │   ├── programs.controller.js
    │   ├── analytics.controller.js
    │   ├── student.controller.js
    │   ├── quizzes.controller.js
    │   └── chat.controller.js
    ├── services/
    │   ├── googleAuth.js     # verifies Google ID tokens
    │   ├── questionImport.js # validates imported questions
    │   ├── progress.js       # skill progress and recommendations
    │   ├── ai.js             # OpenAI client
    │   ├── chatPrompts.js    # system prompts for the assistant
    │   └── chatLimit.js      # 50 messages per day
    ├── seed/
    │   ├── seed.js           # demo data
    │   ├── devProgram.js     # one dev program (TEST01)
    │   ├── valid-questions.json
    │   └── invalid-questions.json
    └── uploads/              # uploaded PDFs (not in Git)
```

## Team Workflow

Read [CONVENTIONS.md](CONVENTIONS.md) and [docs/WORKFLOW.md](docs/WORKFLOW.md) before you start.

- Each developer works on her own branch. Never push directly to `main`.
- Every morning, merge the latest `main` into your branch.
- Push your branch every day by 20:00.
- Merge into `main` only through a Pull Request, after a teammate has reviewed and run the code.
- Every Pull Request runs the CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)): the client build and the server tests. Merge only when it is green.
- Need to change a file another developer owns? Ask her first. The owner is written at the top of each file.

```bash
git switch main
git pull
git switch <your-branch>
git merge main

git add .
git commit -m "Add login form"
git push -u origin <your-branch>
```
