// Owner: Dev C (ג)

import SummaryCards from "./SummaryCards.jsx";
import CourseCard from "./CourseCard.jsx";
import MaterialsModal from "./MaterialsModal.jsx";
import SkillProgress from "./SkillProgress.jsx";
import styles from "./StudentDashboard.module.css";
import Sidebar from "../../components/Sidebar.jsx";
import { House } from "lucide-react";
import EmptyState from "../../components/EmptyState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import JoinCourse from "./JoinCourse.jsx";

export default function StudentDashboard() {
  const { logout } = useAuth();
  const items = [
    {
      label: "Home",
      icon: House,
      active: true,
    },
    {
      label: "My Progress",
      active: false,
    },
  ];
  return (
    <div className="layout">
      <Sidebar items={items} roleLabel={"Student"} onLogout={logout} />
      <main className={`page ${styles.root}`}>
        <div className="row-between">
          <h1>Student home</h1>
          <JoinCourse />
        </div>

        <SummaryCards />
        <CourseCard />
        <MaterialsModal />
        <SkillProgress />
      </main>
    </div>
  );
}
