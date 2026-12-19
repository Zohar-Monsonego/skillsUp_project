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
import JoinCourse from './JoinCourse.jsx';
import { useQuery } from '@tanstack/react-query';
import { getDashboard } from '../../api/student.api.js';
import { QUERY_KEYS } from '../../constants.js';

const samplePrograms = [
  {
    _id: '1',
    name: 'Cyber Training',
    achievedSkills: 4,
    totalSkills: 8,
    topics: [
      { _id: 't1', name: 'Programming', score: 77, status: 'achieved' },
      { _id: 't2', name: 'Networks', score: 67, status: 'practice' },
    ],
  },

  {
    _id: '2',
    name: 'Web Development',
    achievedSkills: 4,
    totalSkills: 8,
    topics: [
      { _id: 't3', name: 'HTML', score: 77, status: 'practice' },
      { _id: 't4', name: 'React', score: 67, status: 'practice' },
    ],
  },

  {
    _id: '3',
    name: 'Databases',
    achievedSkills: 4,
    totalSkills: 8,
    topics: [
      { _id: 't5', name: 'SQL', score: null, status: 'not-tested' },
      { _id: 't6', name: 'MongoDB', score: null, status: 'not-tested' },
    ],
  },
];

export default function StudentDashboard() {
  //getting the student's programs data from the server
  const { data, isPending, error } = useQuery({
    queryKey: QUERY_KEYS.dashboard,
    queryFn: getDashboard,
  });

  const { user, logout } = useAuth();
  const items = [
    {
      label: 'Home',
      icon: House,
      active: true,
    },
    {
      label: 'My Progress',
      active: false,
    },
  ];
  return (
    <div className="layout">
      <Sidebar items={items} roleLabel={'Student'} onLogout={logout} />
      <main className={`page ${styles.root}`}>
        <div className="row-between">
          <div>
            <h1>{`Welcome back, ${user?.name?.split(' ')[0]}`}</h1>
            <p className="muted">Pick a course and go straight to practice</p>
          </div>
          <JoinCourse />
        </div>

        <SummaryCards />
        <h2>My courses</h2>
        <div className="grid">
          {isPending && <p className="muted">Loading...</p>}
          {error && <p className="message message-errro">{error.message}</p>}

          {data &&
            data.programs.map((program) => {
              return <CourseCard key={program._id} program={program} />;
            })}
        </div>

        <MaterialsModal />
        <SkillProgress />
      </main>
    </div>
  );
}
