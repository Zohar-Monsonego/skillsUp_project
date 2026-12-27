// Owner: Dev C (ג)

import SummaryCards from './SummaryCards.jsx';
import CourseCard from './CourseCard.jsx';
import MaterialsModal from './MaterialsModal.jsx';
import SkillProgress from './SkillProgress.jsx';
import styles from './StudentDashboard.module.css';
import Sidebar from '../../components/Sidebar.jsx';
import { House } from 'lucide-react';
import EmptyState from '../../components/EmptyState.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAssistant } from '../../context/AssistantContext.jsx';
import JoinCourse from './JoinCourse.jsx';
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
  const items = [{ label: 'Home', icon: House, active: true, onClick: () => {} }];

  // The AI tutor opens from the button in the corner (AssistantWidget), about one of the courses
  const programs = data?.programs ?? [];
  useAssistant(
    programs.length > 0
      ? {
          programs: programs.map(({ _id, name }) => ({ _id, name })),
          programId: programs[0]._id,
        }
      : data && {
          unavailable:
            'Join a course with the code from your teacher. Then you can ask the AI tutor about it.',
        },
  );

  return (
    <div className="layout">
      <Sidebar items={items} roleLabel={'Student'} onLogout={logout} />
      <main className={`page ${styles.root}`}>{renderHome()}</main>
    </div>
  );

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
