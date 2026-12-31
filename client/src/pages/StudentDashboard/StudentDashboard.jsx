// Owner: Dev C (ג)

import SummaryCards from './SummaryCards.jsx';
import CourseCard from './CourseCard.jsx';
import SkillProgress from './SkillProgress.jsx';
import styles from './StudentDashboard.module.css';
import Sidebar from '../../components/Sidebar.jsx';
import { useEffect, useRef, useState } from 'react';
import { ChartColumn, House } from 'lucide-react';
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

  // The top of the page, and the "My progress by skill" section, for the sidebar to scroll to
  const topRef = useRef(null);
  const progressRef = useRef(null);
  // true while the progress section fills the upper half of the screen: My Progress is lit then
  const [progressInView, setProgressInView] = useState(false);

  const hasPrograms = Boolean(data?.programs?.length);

  useEffect(() => {
    const section = progressRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setProgressInView(entry.isIntersecting),
      { rootMargin: '0px 0px -50% 0px' },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [hasPrograms]);

  function scrollTo(ref) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  const items = [
    { label: 'Home', icon: House, active: !progressInView, onClick: () => scrollTo(topRef) },
    // Only when there is something to show there
    ...(hasPrograms
      ? [
          {
            label: 'My Progress',
            icon: ChartColumn,
            active: progressInView,
            onClick: () => scrollTo(progressRef),
          },
        ]
      : []),
  ];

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
        <div className="row-between" ref={topRef}>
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

        {hasPrograms && (
          <div ref={progressRef} id="my-progress" className={styles.progress}>
            <SkillProgress programs={data.programs} />
          </div>
        )}
      </>
    );
  }
}
