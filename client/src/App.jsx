// Owner: Dev A (א)
// All pages are already registered here, so nobody else needs to edit this file.
import { Navigate, Route, Routes } from 'react-router';
import { PATHS, ROLES } from './constants.js';
import RequireRole from './components/RequireRole.jsx';
import AssistantWidget from './components/AssistantWidget.jsx';
import { AssistantProvider } from './context/AssistantContext.jsx';
import AuthPage from './pages/AuthPage/AuthPage.jsx';
import AdminDashboard from './pages/AdminDashboard/AdminDashboard.jsx';
import ProgramBuilder from './pages/ProgramBuilder/ProgramBuilder.jsx';
import StudentDashboard from './pages/StudentDashboard/StudentDashboard.jsx';
import QuizPage from './pages/QuizPage/QuizPage.jsx';
import PrivacyPage from './pages/PrivacyPage/PrivacyPage.jsx';

export default function App() {
  return (
    // The AI assistant stays open while moving between pages. Each page decides if it has it.
    <AssistantProvider>
      <Routes>
        <Route path={PATHS.auth} element={<AuthPage />} />
        <Route path={PATHS.privacy} element={<PrivacyPage />} />

        <Route element={<RequireRole role={ROLES.TEACHER} />}>
          <Route path={PATHS.teacher} element={<AdminDashboard />} />
          <Route path={PATHS.newProgram} element={<ProgramBuilder />} />
          <Route path={PATHS.editProgram(':id')} element={<ProgramBuilder />} />
        </Route>

        <Route element={<RequireRole role={ROLES.STUDENT} />}>
          <Route path={PATHS.student} element={<StudentDashboard />} />
          {/* Focused practice: /student/quiz/:programId?skill=<skillId> */}
          <Route path={PATHS.quiz(':programId')} element={<QuizPage />} />
        </Route>

        <Route path="*" element={<Navigate to={PATHS.auth} replace />} />
      </Routes>
      <AssistantWidget />
    </AssistantProvider>
  );
}
