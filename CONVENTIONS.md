# מה אחיד אצל כולנו

כל מה שמשותף לארבע המפתחות נמצא כאן או בקבצים שבטבלה. לפני ששינוי באחד מהם עולה, מסכימות עליו בקבוצה.

| מה | איפה |
| --- | --- |
| צבעים, גופנים, גדלים וריווחים | `client/src/styles/tokens.css` |
| עיצוב בסיסי ומחלקות משותפות | `client/src/styles/global.css` |
| רכיבים משותפים | `client/src/components` |
| כתובות, סטטוסים, תפקידים ומפתחות של Query | `client/src/constants.js` |
| אותם ערכים בשרת | `server/constants.js` |

## עיצוב

- לא כותבות קוד צבע בשום קובץ חוץ מ-`tokens.css`. כותבות `var(--color-card)`.
- צבע של מיומנות תמיד לפי הסטטוס שלה: `SKILL_STATUS[status].color`.
- כותרות, שדות וטבלאות כבר מעוצבים. כותבות `<input>` רגיל, בלי מחלקה.
- עיצוב של עמוד אחד נכתב ב-`.module.css` שלו.
- אייקונים רק מ-Lucide, בגודל 20.
- רוחב אחד לטלפון בכל הפרויקט: `@media (max-width: 768px)`.

מחלקות מוכנות:

| מחלקה | למה |
| --- | --- |
| `layout`, `page` | תפריט צד ולידו תוכן העמוד |
| `stack`, `row`, `row-between`, `grid` | סידור של פריטים |
| `field`, `hint`, `field-error` | שדה בטופס, הסבר ושגיאה |
| `message` עם `message-success`, `message-warning` או `message-error` | הודעה |
| `big-number`, `join-code`, `muted`, `table-scroll` | מספר גדול, קוד הצטרפות, טקסט משני, טבלה רחבה |

דוגמה:

```jsx
<div className="layout">
  <Sidebar items={items} />
  <main className="page">
    <div className="row-between">
      <h1>Programs</h1>
      <Button>Create training program</Button>
    </div>
    <div className="grid">
      <Card>...</Card>
      <Card highlight>...</Card>
    </div>
  </main>
</div>
```

## שמות

- רכיב וקובץ שלו: `CourseCard.jsx`. פונקציה ומשתנה: `getDashboard`.
- הממשק והקוד באנגלית.
- אותו דבר נקרא באותו שם בכל מקום: `program` ולא `course`, `skill`, `topic`, `joinCode`, `targetScore`. במסך מותר לכתוב Course לתלמיד.
- מזהה שמגיע מהשרת הוא `_id`. מזהה שנשלח בבקשה נקרא לפי מה שהוא: `programId`, `skillId`.

## נתונים

- ציון הוא מספר שלם מ-0 עד 100. בלי תשובות הוא `null`, ולא 0. מציגות אותו עם `formatScore(score)`.
- כל החישובים נעשים בשרת, ב-`services/progress.js`.
- בקשות לשרת יוצאות רק דרך הפונקציות ב-`client/src/api`, עם `useQuery` או `useMutation` ועם `QUERY_KEYS`.
- בכל עמוד מטפלות בארבעה מצבים: טעינה, שגיאה, ריק ויש נתונים.

## שגיאות

השרת מחזיר תמיד `{ "message": "..." }`, והמסך מציג את ההודעה.

| סטטוס | מתי |
| --- | --- |
| 400 | הנתונים שנשלחו לא תקינים |
| 401 | לא מחוברת, או שההתחברות עם Google נכשלה |
| 403 | מחוברת, אבל אין הרשאה |
| 404 | לא נמצא, כולל Join Code שגוי |
| 409 | מתנגש עם מה שקיים: משתמש שכבר רשום, קורס שכבר הצטרפו אליו, מחיקה של מיומנות עם תוצאות |

## מה כל נתיב מקבל ומחזיר

זו הצעה. צריך לאשר אותה יחד ביום 1, ואחר כך לא משנות שם של שדה בלי להודיע.

### התחברות (א)

```js
// Sign-in with Google only. credential = the ID token from the Google button.
// POST /api/auth/google            body: { credential }
{ token, user: { _id, name, email, role, avatar } }
// or, for someone who is not registered yet:
{ needsRegistration: true, name, email }

// POST /api/auth/google/register   body: { credential, role, joinCode }   (joinCode: student only)
{ token, user: { _id, name, email, role, avatar } }

// GET /api/auth/me
{ user: { _id, name, email, role, avatar } }
```

### תוכניות (ב)

```js
// GET /api/programs
[{ _id, name, joinCode, published, studentsCount, topicsCount, questionsCount }]

// POST /api/programs   body: { name, description, targetScore, topics }
// GET /api/programs/:id
// PUT /api/programs/:id   body: { name, description, targetScore, published, topics }
{ _id, name, description, targetScore, joinCode, published,
  topics: [{ _id, name, text, pdfUrl, pdfName, questionsCount, skills: [{ _id, name }] }] }

// POST /api/programs/:id/topics/:topicId/pdf   form field: file
{ pdfUrl, pdfName}

// POST /api/programs/:id/topics/:topicId/questions   form field: file
{ imported }
```

### נתוני המורה (ג)

```js
// GET /api/programs/:id/analytics
{ studentsCount, average, completedCount,
  topics: [{ _id, name, score }],
  students: [{ _id, name, average, mastery, weakestSkill: { _id, name } }] }

// GET /api/programs/:id/students/:studentId
{ _id, name, average, mastery, skills: [{ _id, name, score, status }] }
```

### תלמיד (ג)

```js
// POST /api/student/join   body: { joinCode }
{ program: { _id, name } }

// GET /api/student/dashboard
{ summary: { mastery, achievedSkills, totalSkills, average, quizzesCount },
  recommended: { programId, topicName, skill: { _id, name }, score, targetScore },
  programs: [{ _id, name, achievedSkills, totalSkills,
    topics: [{ _id, name, score, text, pdfUrl, pdfName, skills: [{ _id, name, score, status }] }] }] }
```

`recommended` הוא `null` כשאין מיומנות מתחת ליעד. כך גם `weakestSkill`.

### מבחן (ד)

שלושה סוגי מבחנים. כל סוג מקבל רק את המזהה שלו, ושילוב אחר מחזיר 400.

| `type` | מה נשלח | השאלות | כתובת בלקוח |
| --- | --- | --- | --- |
| `general` | בלי `topicId` ובלי `skillId` | מכל הקורס, מפוזרות בין המיומנויות | `PATHS.quiz(programId)` |
| `topic` | `topicId` | מכל המיומנויות של הנושא | `PATHS.topicQuiz(programId, topicId)` |
| `focused` | `skillId` | מהמיומנות בלבד | `PATHS.focusedQuiz(programId, skillId)` |

עד 10 שאלות בכל מבחן. ממוצע התלמידה מחושב ממבחני `general` בלבד, וציוני המיומנויות מכל הסוגים.

```js
// POST /api/quizzes/start   body: { programId, type, topicId?, skillId? }
{ message, type, questions: [{ _id, question, options, topicId, skillId }] }   // without correctAnswer

// POST /api/quizzes/submit   body: { programId, type, topicId?, skillId?, answers: [{ questionId, selected }] }
{ message, resultId, score, totalQuestions, correctCount,
  skills: [{ skillId, skillName, correct, total, score }],
  mistakes: [{ questionId, question, skillId, options, selected, correctAnswer }] }
```
