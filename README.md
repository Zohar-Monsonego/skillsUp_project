# skillsUp

פלטפורמת תרגול: מורה בונה תוכנית עם נושאים, מיומנויות ושאלות, ותלמידים מתרגלים ורואים מה עוד צריך לחזק.

React, Vite, Express, MongoDB

## התקנה ראשונה

צריך Node.js בגרסה 20.19 ומעלה, ו-MongoDB מותקן במחשב או חשבון ב-MongoDB Atlas.

```bash
git clone <repository-url>
cd <repository-folder>

cd server
npm install
cp .env.example .env

cd ../client
npm install
```

פתחו את `server/.env` ומלאו:

- `MONGODB_URI`: הכתובת של מסד הנתונים. ברירת המחדל מתאימה ל-MongoDB שמותקן במחשב.
- `JWT_SECRET`: מחרוזת ארוכה ואקראית.

הקובץ `.env` לא עולה ל-Git. שולחים את הערכים זו לזו בפרטי.

## הרצה

פותחים שני טרמינלים:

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

האתר נמצא ב-http://localhost:5173. כדי לבדוק שהשרת עובד, פותחים את http://localhost:4000/api/health.

נתונים לדוגמה, אחרי ש-ד כותבת את הסקריפט: `npm run seed` מתוך `server`.

## העמודים

| כתובת | עמוד | מפתחת |
| --- | --- | --- |
| `/` | התחברות והרשמה | א |
| `/teacher` | בית המורה | א |
| `/teacher/programs/new` | יצירת תוכנית | ב |
| `/teacher/programs/:id/edit` | עריכת תוכנית | ב |
| `/student` | בית התלמיד | ג |
| `/student/quiz/:programId` | מבחן ותוצאות | ד |

## איך מתחילים לעבוד

קודם קוראות את [CONVENTIONS.md](CONVENTIONS.md): הצבעים, העיצוב, השמות ומה כל נתיב מחזיר.

בראש כל קובץ קוד כתוב מי אחראית עליו, למשל `Owner: Dev A (א)`. כדי למצוא את המשימות מחפשים `TODO` בעורך הקוד.

נתיב שעוד לא נכתב מחזיר סטטוס 501 עם שם הפונקציה ושם המפתחת. כל הנתיבים המוגנים יחזירו 501 עד ש-א כותבת את `requireAuth`.

## עבודה עם Git

```bash
# first time: your own branch
git switch -c dev-a

# every morning
git switch main
git pull
git switch dev-a
git merge main

# every day, until 20:00
git add .
git commit -m "Add login form"
git push -u origin dev-a
```

- במקום `dev-a` כל אחת כותבת את האות שלה: `dev-a`, `dev-b`, `dev-c`, `dev-d`.
- לא עושות פוש ישיר ל-`main`. ממזגות ב-Pull Request, אחרי שחברה אחת ראתה את הקוד והוא רץ.
- צריך לשנות קובץ של מפתחת אחרת? מבקשים ממנה.


## מבנה הפרויקט (Project Structure)

```text
├── client/
│   ├── package.json              # [א]
│   └── src/
│       ├── main.jsx              # [א]
│       ├── App.jsx               # [א]
│       ├── api/
│       │   ├── client.js         # [א]
│       │   ├── auth.api.js       # [א]
│       │   ├── analytics.api.js  # [א]
│       │   ├── programs.api.js   # [ב]
│       │   ├── student.api.js    # [ג]
│       │   └── quizzes.api.js    # [ד]
│       ├── context/
│       │   └── AuthContext.jsx   # [א]
│       ├── components/
│       │   ├── RequireRole.jsx   # [א]
│       │   ├── Button.jsx        # [ג]
│       │   ├── Card.jsx          # [ג]
│       │   ├── Sidebar.jsx       # [ג]
│       │   ├── Modal.jsx         # [ג]
│       │   ├── ProgressBar.jsx   # [ג]
│       │   ├── ProgressRing.jsx  # [ג]
│       │   └── EmptyState.jsx    # [ג]
│       ├── styles/
│       │   ├── tokens.css        # [ג]
│       │   └── global.css        # [ג]
│       └── pages/
│           ├── AuthPage/
│           │   ├── AuthPage.jsx      # [א]
│           │   ├── LoginForm.jsx     # [א]
│           │   └── RegisterForm.jsx  # [א]
│           ├── AdminDashboard/
│           │   ├── AdminDashboard.jsx # [א]
│           │   ├── Overview.jsx       # [א]
│           │   ├── Students.jsx       # [א]
│           │   ├── StudentReport.jsx  # [א]
│           │   └── Programs.jsx       # [א]
│           ├── ProgramBuilder/
│           │   ├── ProgramBuilder.jsx # [ב]
│           │   ├── StepDetails.jsx    # [ב]
│           │   ├── StepTopics.jsx     # [ב]
│           │   ├── StepContent.jsx    # [ב]
│           │   └── ProgramSummary.jsx # [ב]
│           ├── StudentDashboard/
│           │   ├── StudentDashboard.jsx # [ג]
│           │   ├── SummaryCards.jsx     # [ג]
│           │   ├── CourseCard.jsx       # [ג]
│           │   ├── JoinCourse.jsx       # [ג]
│           │   ├── MaterialsModal.jsx   # [ג]
│           │   └── SkillProgress.jsx    # [ג]
│           └── QuizPage/
│               ├── QuizPage.jsx      # [ד]
│               ├── Question.jsx      # [ד]
│               ├── Results.jsx       # [ד]
│               └── MistakeReview.jsx # [ד]
│
└── server/
    ├── package.json              # [א]
    ├── server.js                 # [א]
    ├── app.js                    # [א]
    ├── .env.example              # [א]
    ├── config/
    │   └── db.js                 # [א]
    ├── models/
    │   ├── User.js               # [א]
    │   ├── Program.js            # [ב]
    │   ├── Question.js           # [ב]
    │   └── Result.js             # [ד]
    ├── middleware/
    │   ├── auth.js               # [א]
    │   ├── errorHandler.js       # [א]
    │   ├── programOwner.js       # [ב]
    │   └── upload.js             # [ב]
    ├── routes/
    │   ├── auth.routes.js        # [א]
    │   ├── programs.routes.js    # [ב]
    │   ├── student.routes.js     # [ג]
    │   ├── analytics.routes.js   # [ג]
    │   └── quizzes.routes.js     # [ד]
    ├── controllers/
    │   ├── auth.controller.js      # [א]
    │   ├── programs.controller.js  # [ב]
    │   ├── student.controller.js   # [ג]
    │   ├── analytics.controller.js # [ג]
    │   └── quizzes.controller.js   # [ד]
    ├── services/
    │   ├── questionImport.js     # [ב]
    │   └── progress.js           # [ג]
    ├── seed/
    │   ├── seed.js               # [ד]
    │   ├── valid-questions.json   # [ד]
    │   └── invalid-questions.json # [ד]
    └── uploads/


//חשוב (שילת יום א)

## Demo Data

To generate demo data, run:

```bash
cd server
npm run seed
```

**Warning:** Run only against a dedicated test database. The seed script deletes existing users, programs, questions and results.

### Demo Accounts

| Role | Email |
|---|---|
| Teacher | teacher@skillsup.com |
| Student | shilat@skillsup.com |
| Student | zoar@skillsup.com |
| Student | hodaya@skillsup.com |
| Student | tair@skillsup.com |
| Student | shira@skillsup.com |

**Demo password:** `Demo1234!`

**Program:** Cyber Training

**Join code:** `CYB-7K42`

### Question Import Fixtures

- `server/seed/valid-questions.json` – valid questions.
- `server/seed/invalid-questions.json` – validation error scenarios.
