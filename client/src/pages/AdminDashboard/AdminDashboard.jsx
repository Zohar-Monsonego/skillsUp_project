// Owner: Dev A (א)

import { useNavigate } from 'react-router';
import { House, Plus } from 'lucide-react';
import Sidebar from '../../components/Sidebar.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { PATHS } from '../../constants.js';
import Overview from './Overview.jsx';
import Students from './Students.jsx';
import StudentReport from './StudentReport.jsx';
import Programs from './Programs.jsx';
import styles from './AdminDashboard.module.css';

// TODO: replace this with the real page. For now it only shows that its parts load.
export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const items = [
    { label: 'Home', icon: House, active: true },
    { label: 'New program', icon: Plus, onClick: () => navigate(PATHS.newProgram) },
  ];

  return (
    <div className="layout">
      <Sidebar items={items} roleLabel="Teacher" onLogout={logout} />
      <main className={`page ${styles.root}`}>
        <h1>Teacher home</h1>
        <Overview />
        <Students />
        <StudentReport />
        <Programs />
      </main>
    </div>
  );
}
