// Owner: Dev C (ג)

import SummaryCards from './SummaryCards.jsx';
import CourseCard from './CourseCard.jsx';
import MaterialsModal from './MaterialsModal.jsx';
import SkillProgress from './SkillProgress.jsx';
import styles from './StudentDashboard.module.css';
import Sidebar from '../../components/Sidebar.jsx';
import { House, Sparkles } from 'lucide-react';
import EmptyState from '../../components/EmptyState.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import JoinCourse from './JoinCourse.jsx';
import StudentAssistant from './StudentAssistant.jsx';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../../api/student.api.js';
import { QUERY_KEYS } from '../../constants.js';

export default function StudentDashboard() {
  //getting the student's programs data from the server
  const { data, isPending, error } = useQuery({
    queryKey: QUERY_KEYS.dashboard,
    queryFn: getDashboard,
  });

  const { user, logout } = useAuth();
  // 'home' or 'tutor'
  const [activeView, setActiveView] = useState('home');
  const items = [
    {
      label: 'Home',
      icon: House,
      active: activeView === 'home',
      onClick: () => setActiveView('home'),
    },
    {
      label: 'AI Tutor',
      icon: Sparkles,
      active: activeView === 'tutor',
      onClick: () => setActiveView('tutor'),
    },
  ];
  return (
    <div className="layout">
      <Sidebar items={items} roleLabel={'Student'} onLogout={logout} />
      <main className={`page ${styles.root}`}>
        {activeView === 'tutor' ? renderTutor() : renderHome()}
      </main>
    </div>
  );

  function renderTutor() {
    if (isPending) return <p className="muted">Loading...</p>;
    if (error) return <p className="message message-error">{error.message}</p>;
    return <StudentAssistant programs={data.programs} />;
  }

  function renderHome() {
    return (
      <>
        <div className="row-between">
          <div>
            <h1>{`Welcome back, ${user?.name?.split(' ')[0]}`}</h1>
            <p className="muted">Pick a course and go straight to practice</p>
          </div>
          <JoinCourse />
        </div>

        {data && <SummaryCards summary={data.summary} recommended={data.recommended} />}
        <h2>My courses</h2>
        {isPending && <p className="muted">Loading...</p>}
        {error && <p className="message message-error">{error.message}</p>}

        {data && data.programs.length === 0 && (
          <EmptyState
            title="No courses yet"
            text="Use the Join course button above to add one with your teacher's code"
          />
        )}

        {/* Three cards fit in a row. A fourth one and on: scroll sideways, the cards keep their size */}
        {data && data.programs.length > 0 && (
          <div className={styles.courses} tabIndex={0} role="region" aria-label="My courses">
            {data.programs.map((program) => (
              <CourseCard key={program._id} program={program} />
            ))}
          </div>
        )}

        {data && <SkillProgress programs={data.programs} />}
      </>
    );
  }
}
