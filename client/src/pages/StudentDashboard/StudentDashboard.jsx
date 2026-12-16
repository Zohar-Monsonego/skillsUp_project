// Owner: Dev C (ג)

import SummaryCards from './SummaryCards.jsx';
import CourseCard from './CourseCard.jsx';
import JoinCourse from './JoinCourse.jsx';
import MaterialsModal from './MaterialsModal.jsx';
import SkillProgress from './SkillProgress.jsx';
import styles from './StudentDashboard.module.css';

// TODO: replace this with the real page. For now it only shows that its parts load.
export default function StudentDashboard() {
  return (
    <main className={`page ${styles.root}`}>
      <h1>Student home</h1>
      <SummaryCards />
      <CourseCard />
      <JoinCourse />
      <MaterialsModal />
      <SkillProgress />
    </main>
  );
}
