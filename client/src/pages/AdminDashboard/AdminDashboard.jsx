// Owner: Dev A (א)

import Overview from './Overview.jsx';
import Students from './Students.jsx';
import StudentReport from './StudentReport.jsx';
import Programs from './Programs.jsx';
import styles from './AdminDashboard.module.css';

// TODO: replace this with the real page. For now it only shows that its parts load.
export default function AdminDashboard() {
  return (
    <main className={`page ${styles.root}`}>
      <h1>Teacher home</h1>
      <Overview />
      <Students />
      <StudentReport />
      <Programs />
    </main>
  );
}
